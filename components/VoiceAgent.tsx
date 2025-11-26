import React, { useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../utils/audio';
import { Appointment } from '../types';

interface VoiceAgentProps {
  onAppointmentBooked: (appt: Appointment) => void;
  onError: (msg: string) => void;
}

const VoiceAgent: React.FC<VoiceAgentProps> = ({ onAppointmentBooked, onError }) => {
  const [isActive, setIsActive] = useState(false);
  const [volume, setVolume] = useState(0);
  const [statusText, setStatusText] = useState("Ready to start");
  
  // Refs for audio handling to avoid re-renders
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null);
  const isMountedRef = useRef<boolean>(false);
  
  // Tool Declaration
  const bookAppointmentTool: FunctionDeclaration = {
    name: 'bookAppointment',
    description: 'Use this tool to submit the collected information for the appointment review.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        patientName: { type: Type.STRING, description: 'The full name of the patient' },
        date: { type: Type.STRING, description: 'The date of appointment in YYYY-MM-DD format' },
        time: { type: Type.STRING, description: 'The time of appointment in HH:MM 24-hour format' },
        reason: { type: Type.STRING, description: 'The reason for the visit (e.g., Checkup, Cleaning, Pain)' },
      },
      required: ['patientName', 'date', 'time', 'reason'],
    },
  };

  const checkAvailabilityTool: FunctionDeclaration = {
    name: 'checkAvailability',
    description: 'Check if a specific date is available. Returns a list of taken times.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        date: { type: Type.STRING, description: 'Date to check in YYYY-MM-DD format' }
      },
      required: ['date']
    }
  };

  const stopAgent = useCallback(() => {
    setIsActive(false);
    setStatusText("Session ended");
    isMountedRef.current = false;
    
    // Stop Audio Context and Tracks
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    // Close Session
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
  }, []);

  const startAgent = async () => {
    try {
      // 1. Safety Check for API Key
      let apiKey = '';
      try {
        apiKey = process.env.API_KEY || '';
      } catch (e) {
        // Suppress reference error if process is undefined in browser
        console.warn("process.env is not defined. Ensure you are using a bundler or have set up the environment variables.");
      }

      if (!apiKey) {
        throw new Error("API Key is missing. Please check your .env file or environment configuration.");
      }

      setStatusText("Connecting...");
      setIsActive(true);
      isMountedRef.current = true;

      const ai = new GoogleGenAI({ apiKey });

      // Initialize Audio Contexts
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx; // Store output context for closing later

      // Get Mic Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are a helpful, professional, and friendly receptionist at 'DentalAI Hospital'. 
          Your goal is to collect appointment details (Name, Date, Time, and Reason) to prepare a draft.
          
          CRITICAL RULES:
          1. Ask for the Patient Name. (If unclear, ask them to spell it to ensure accuracy).
          2. Ask for Date and Time.
             - When a user provides a date, you MUST use the 'checkAvailability' tool to see if the time is free.
             - If the time is taken (returned by the tool), inform the user and suggest another time.
             - Only proceed if the slot is free.
          3. Ask for the Reason.
          4. IMPORTANT: When you have all the information and the slot is valid, say exactly: "Perfect, I am pulling up the form for you to review now." 
          5. IMMEDIATELY after speaking that phrase, call the 'bookAppointment' tool. Do not wait for the user to reply.
          
          Be concise. Do not talk for too long.`,
          tools: [{ functionDeclarations: [bookAppointmentTool, checkAvailabilityTool] }],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
        callbacks: {
          onopen: () => {
            if (!isMountedRef.current) {
                // User stopped before connection opened
                return;
            }
            setStatusText("Listening...");
            sessionPromise.then(session => {
                sessionRef.current = session;
                // Double check if we should close immediately
                if (!isMountedRef.current) {
                    session.close();
                }
            })

            // Setup Input Processing
            const source = inputCtx.createMediaStreamSource(stream);
            sourceRef.current = source;
            
            // 4096 buffer size for balance between latency and performance
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              if (!isMountedRef.current) return;
              
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Simple volume meter
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
              setVolume(Math.sqrt(sum / inputData.length) * 100);

              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then((session) => {
                if (isMountedRef.current) {
                    session.sendRealtimeInput({ media: pcmBlob });
                }
              });
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (!isMountedRef.current) return;

            // Handle Audio Output
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
               // Ensure nextStartTime is at least current time to avoid overlap or gaps
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);

               const audioBuffer = await decodeAudioData(
                 base64ToUint8Array(base64Audio),
                 outputCtx,
                 24000,
                 1
               );

               const source = outputCtx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(outputCtx.destination);
               source.start(nextStartTimeRef.current);
               
               nextStartTimeRef.current += audioBuffer.duration;
            }

            // Handle Tool Calls
            if (msg.toolCall) {
               for (const fc of msg.toolCall.functionCalls) {
                 if (fc.name === 'checkAvailability') {
                    const args = fc.args as any;
                    // Dynamically import to avoid circular dep issues in this snippet, 
                    // or assume getTakenSlots is available. ideally passed via props or imported
                    // For now we will assume the import exists in the file structure
                    const { getTakenSlots } = await import('../utils/googleSheets');
                    const takenTimes = await getTakenSlots(args.date);
                    
                     sessionPromise.then(session => {
                        if (isMountedRef.current) {
                            session.sendToolResponse({
                                functionResponses: {
                                    name: fc.name,
                                    id: fc.id,
                                    response: { takenTimes: takenTimes }
                                }
                            });
                        }
                    });
                 }
                 else if (fc.name === 'bookAppointment') {
                    const args = fc.args as any;
                    const appointment: Appointment = {
                        patientName: args.patientName,
                        date: args.date,
                        time: args.time,
                        reason: args.reason,
                        durationMinutes: 30 // Default duration
                    };
                    
                    // Respond to model
                    sessionPromise.then(session => {
                        if (isMountedRef.current) {
                            session.sendToolResponse({
                                functionResponses: {
                                    name: fc.name,
                                    id: fc.id,
                                    response: { result: "Success" }
                                }
                            });
                        }
                    });

                    setStatusText("Drafting appointment...");

                    // DYNAMIC DELAY CALCULATION:
                    const currentTime = outputCtx.currentTime;
                    const timeRemainingInQueue = Math.max(0, nextStartTimeRef.current - currentTime);
                    const delayMs = (timeRemainingInQueue * 1000) + 1000;
                    
                    console.log(`Waiting ${Math.round(delayMs)}ms for AI to finish speaking...`);

                    setTimeout(() => {
                        if (isMountedRef.current) {
                            stopAgent();
                            onAppointmentBooked(appointment);
                        }
                    }, delayMs);
                 }
               }
            }
          },
          onclose: () => {
             if (isMountedRef.current) stopAgent(); 
          },
          onerror: (e) => {
            console.error("Live API Error", e);
            onError("Connection error. Please check your network and API key.");
            stopAgent();
          }
        }
      });

    } catch (err: any) {
      console.error(err);
      onError(err.message || "Failed to start voice agent");
      setIsActive(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-xl border border-[#A4D6E1] max-w-md w-full mx-auto">
      <div className={`relative w-32 h-32 flex items-center justify-center rounded-full transition-all duration-300 ${isActive ? 'bg-[#E5F3F3]' : 'bg-[#E5F3F3]'}`}>
        {/* Visualizer Rings */}
        {isActive && (
            <>
                <div className="absolute inset-0 rounded-full bg-[#4E8C8C] opacity-20 animate-ping" style={{ animationDuration: '2s' }}></div>
                <div className="absolute inset-2 rounded-full bg-[#A4D6E1] opacity-20 animate-pulse" style={{ transform: `scale(${1 + volume / 10})` }}></div>
            </>
        )}
        
        <button
            onClick={isActive ? stopAgent : startAgent}
            className={`z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-[#4E8C8C] hover:bg-[#3A6B6B]'}`}
        >
            {isActive ? (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            )}
        </button>
      </div>

      <h3 className="mt-6 text-xl font-semibold text-[#2C3E50]">
        {isActive ? "Listening..." : "Tap to Speak"}
      </h3>
      <p className="mt-2 text-sm text-[#2C3E50]/70 text-center px-4">
        {isActive ? statusText : "Talk to our AI receptionist to draft your appointment."}
      </p>

      {isActive && (
          <div className="mt-4 flex gap-1 h-4 items-center">
              {[...Array(5)].map((_, i) => (
                  <div key={i} 
                       className="w-1 bg-[#4E8C8C] rounded-full transition-all duration-75"
                       style={{ height: `${Math.max(4, Math.random() * volume * 2 + 4)}px` }}
                  />
              ))}
          </div>
      )}
    </div>
  );
};

export default VoiceAgent;