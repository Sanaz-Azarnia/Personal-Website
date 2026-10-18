//lib/client-api.ts
export async function checkHasMessagesClient(): Promise<boolean> {
  try {
     
    const res = await fetch("/api/check-messages");
    if (!res.ok) return false;
    const data = await res.json();
    return data.hasMessages || false;
  } catch {
    return false;
  }
}

export async function getMyMessagesClient(page: number = 1, pageSize: number = 50) {
  try {
    
    const res = await fetch(`/api/my-messages?page=${page}&pageSize=${pageSize}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}