
import { User, AuthSession } from '../types.ts';

export const authService = {
  /**
   * Decodes a Google ID Token (JWT) with Unicode support
   */
  decodeGoogleToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error("Error decoding Google Token:", e);
      return null;
    }
  },

  /**
   * Process a successful Google login
   */
  async handleGoogleLogin(credential: string): Promise<AuthSession> {
    const payload = this.decodeGoogleToken(credential);
    if (!payload) throw new Error("Invalid Google credential.");

    return {
      token: credential,
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        avatarUrl: payload.picture,
        plan: 'Free',
        storageUsed: 0,
        isVerified: payload.email_verified,
        provider: 'google',
        createdAt: new Date().toISOString()
      }
    };
  },

  /**
   * Step 1: Request OTP for an email
   */
  async requestOTP(email: string): Promise<{ success: boolean; message: string }> {
    console.log(`[AuthService] Requesting OTP for ${email}`);
    return new Promise((resolve) => {
      setTimeout(() => resolve({ 
        success: true, 
        message: 'A verification code has been sent to your email.' 
      }), 1200);
    });
  },

  /**
   * Step 2: Verify the OTP and receive session
   */
  async verifyOTP(email: string, otp: string): Promise<AuthSession> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (otp === '123456') {
          resolve({
            token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            user: {
              id: crypto.randomUUID(),
              email,
              name: email.split('@')[0],
              plan: 'Free',
              storageUsed: 0,
              isVerified: true,
              provider: 'email',
              createdAt: new Date().toISOString()
            }
          });
        } else {
          reject(new Error('Invalid verification code. Please try again.'));
        }
      }, 1500);
    });
  },

  saveSession(session: AuthSession) {
    localStorage.setItem('learndora_auth', JSON.stringify(session));
  },

  getSession(): AuthSession | null {
    const data = localStorage.getItem('learndora_auth');
    return data ? JSON.parse(data) : null;
  },

  logout() {
    localStorage.removeItem('learndora_auth');
  }
};
