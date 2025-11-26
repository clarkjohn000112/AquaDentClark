import { Appointment } from '../types';

/**
 * ==========================================
 * GOOGLE APPS SCRIPT CODE (BACKEND)
 * ==========================================
 * 
 * PASTE THIS CODE INTO YOUR GOOGLE SHEETS SCRIPT EDITOR:
 * (Extensions > Apps Script)
 * 
 * function doPost(e) {
 *   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *   var ss = SpreadsheetApp.getActiveSpreadsheet();
 *   var data = JSON.parse(e.postData.contents);
 *   var result = {};
 *   
 *   // 1. CHECK AVAILABILITY
 *   if (data.action === 'check') {
 *     var rows = sheet.getDataRange().getValues();
 *     var takenTimes = [];
 *     for (var i = 1; i < rows.length; i++) {
 *       var rowDate = rows[i][1]; 
 *       var rowTime = rows[i][2]; 
 *       if (rowDate instanceof Date) {
 *         rowDate = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
 *       }
 *       // Loose equality to handle string vs number issues
 *       if (rowDate == data.date) {
 *         takenTimes.push(String(rowTime));
 *       }
 *     }
 *     result.takenTimes = takenTimes;
 *   }
 *   
 *   // 2. BOOK APPOINTMENT
 *   else if (data.action === 'book') {
 *     sheet.appendRow([
 *       data.patientName, 
 *       "'" + data.date, 
 *       "'" + data.time, 
 *       data.reason, 
 *       new Date()
 *     ]);
 *     result.status = 'success';
 *   }
 *   
 *   // 3. LIST APPOINTMENTS (Admin)
 *   else if (data.action === 'list') {
 *      var rows = sheet.getDataRange().getValues();
 *      var appointments = [];
 *      for (var i = 1; i < rows.length; i++) {
 *        if (!rows[i][0]) continue;
 *        var rowDate = rows[i][1];
 *        if (rowDate instanceof Date) {
 *          rowDate = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
 *        }
 *        appointments.push({
 *          patientName: String(rows[i][0]),
 *          date: String(rowDate),
 *          time: String(rows[i][2]),
 *          reason: String(rows[i][3])
 *        });
 *      }
 *      result.appointments = appointments;
 *   }
 * 
 *   // 4. ADMIN LOGIN
 *   else if (data.action === 'login') {
 *      var adminSheet = ss.getSheetByName("Admins");
 *      if (!adminSheet) {
 *        result.status = 'failure';
 *        result.message = 'Admins sheet not found';
 *      } else {
 *        var rows = adminSheet.getDataRange().getValues();
 *        var valid = false;
 *        for (var i = 1; i < rows.length; i++) {
 *          if (String(rows[i][0]) === data.username && String(rows[i][1]) === data.password) {
 *            valid = true;
 *            break;
 *          }
 *        }
 *        result.status = valid ? 'success' : 'failure';
 *      }
 *   }
 * 
 *   // 5. GET SERVICES
 *   else if (data.action === 'getServices') {
 *      var serviceSheet = ss.getSheetByName("Services");
 *      var services = [];
 *      if (serviceSheet) {
 *         var rows = serviceSheet.getDataRange().getValues();
 *         for (var i = 1; i < rows.length; i++) {
 *            if (!rows[i][0]) continue;
 *            services.push({
 *              category: String(rows[i][0]),
 *              name: String(rows[i][1]),
 *              desc: String(rows[i][2])
 *            });
 *         }
 *      }
 *      result.services = services;
 *   }
 * 
 *   // 6. CANCEL APPOINTMENT
 *   else if (data.action === 'cancel') {
 *      var rows = sheet.getDataRange().getValues();
 *      var deleted = false;
 *      
 *      // Normalize target data
 *      var targetName = String(data.patientName).trim().toLowerCase();
 *      var targetDate = String(data.date).trim();
 *      var targetTime = String(data.time).trim();
 *
 *      // Iterate backwards to safely delete
 *      for (var i = rows.length - 1; i >= 1; i--) {
 *        var rowName = String(rows[i][0]).trim().toLowerCase();
 *        var rowDate = rows[i][1];
 *        var rowTime = String(rows[i][2]).trim();
 *        
 *        if (rowDate instanceof Date) {
 *          rowDate = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
 *        }
 *        rowDate = String(rowDate).trim();
 *        
 *        // Strict String Comparison
 *        if (rowDate === targetDate && rowTime === targetTime && rowName === targetName) {
 *          sheet.deleteRow(i + 1); // deleteRow is 1-based
 *          deleted = true;
 *          break; 
 *        }
 *      }
 *      result.status = deleted ? 'success' : 'failure';
 *   }
 *   
 *   return ContentService.createTextOutput(JSON.stringify(result))
 *     .setMimeType(ContentService.MimeType.JSON);
 * }
 * 
 * ==========================================
 */

const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbzyTDX2EBtboc_zLLlcfE2vs5_SK0oPhQZPF8hFezHA25shbp12yc1jpK5wlXZt82k/exec';

export const getTakenSlots = async (date: string): Promise<string[]> => {
  if (!SHEET_API_URL) return [];
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: 'check', date }),
    });
    const data = await response.json();
    return data.takenTimes || [];
  } catch (error) {
    console.error("Failed to fetch slots from Google Sheet", error);
    return [];
  }
};

export const saveAppointmentToSheet = async (appointment: Appointment): Promise<boolean> => {
  if (!SHEET_API_URL) return true;
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: 'book', ...appointment }),
    });
    const data = await response.json();
    return data.status === 'success';
  } catch (error) {
    console.error("Failed to save appointment", error);
    return false;
  }
};

export const getAppointments = async (): Promise<Appointment[]> => {
  if (!SHEET_API_URL) return [];
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: 'list' }),
    });
    const data = await response.json();
    return (data.appointments || []).sort((a: Appointment, b: Appointment) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  } catch (error) {
    console.error("Failed to fetch appointments", error);
    return [];
  }
};

export const cancelAppointment = async (appointment: Appointment): Promise<boolean> => {
  if (!SHEET_API_URL) return true;
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ 
        action: 'cancel', 
        patientName: appointment.patientName,
        date: appointment.date,
        time: appointment.time 
      }),
    });
    const data = await response.json();
    return data.status === 'success';
  } catch (error) {
    console.error("Failed to cancel appointment", error);
    return false;
  }
};

export const verifyAdmin = async (username: string, password: string): Promise<boolean> => {
  if (!SHEET_API_URL) return username === 'admin' && password === 'admin';
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: 'login', username, password }),
    });
    const data = await response.json();
    return data.status === 'success';
  } catch (error) {
    console.error("Admin login check failed", error);
    return false;
  }
};

export interface ServiceData {
  category: string;
  name: string;
  desc: string;
}

export const getServices = async (): Promise<ServiceData[]> => {
  if (!SHEET_API_URL) return [];
  try {
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: 'getServices' }),
    });
    const data = await response.json();
    return data.services || [];
  } catch (error) {
    console.error("Failed to fetch services", error);
    return [];
  }
};