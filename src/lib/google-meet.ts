'use client';

/**
 * @fileOverview A service for interacting with the Google Meet REST API concepts.
 * 
 * Note: In a production environment, this would involve OAuth2 token handling 
 * and direct calls to the Google Calendar/Meet API endpoints.
 */

export interface GoogleMeetSession {
  meetingUrl: string;
  meetingCode: string;
}

/**
 * Simulates the generation of a Google Meet link.
 * For a production app, this would use the 'create' endpoint of the Google Meet API.
 */
export async function createGoogleMeetLink(title: string): Promise<GoogleMeetSession> {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 800));

  // Generate a random 10-character code in the format 'abc-defg-hij'
  const part1 = Math.random().toString(36).substring(2, 5);
  const part2 = Math.random().toString(36).substring(2, 6);
  const part3 = Math.random().toString(36).substring(2, 5);
  
  const code = `${part1}-${part2}-${part3}`;
  
  return {
    meetingUrl: `https://meet.google.com/${code}`,
    meetingCode: code
  };
}

/**
 * Validation logic to check for scheduling conflicts.
 */
export function hasSchedulingConflict(existingSessions: any[], startTime: string, duration: number): boolean {
  const newStart = new Date(startTime).getTime();
  const newEnd = newStart + (duration * 60000);

  return existingSessions.some(session => {
    const start = new Date(session.startTime).getTime();
    const end = start + (session.duration * 60000);
    
    // Check for overlap
    return (newStart < end && newEnd > start);
  });
}
