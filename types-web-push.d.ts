declare module 'web-push' {
  export function sendNotification(
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
    payload: string,
    options: {
      TTL?: number
      timeout?: number
      topic?: string
      vapidDetails: { subject: string; publicKey: string; privateKey: string }
    }
  ): Promise<{ statusCode: number }>
}
