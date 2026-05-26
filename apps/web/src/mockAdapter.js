// In-memory mock database for local development when DATABASE_URL is not set
const mockDb = {
  users: [],
  accounts: [],
  sessions: [],
  verificationTokens: []
};

export default function createMockAdapter() {
  return {
    async createVerificationToken(verificationToken) {
      mockDb.verificationTokens.push(verificationToken);
      return verificationToken;
    },
    async useVerificationToken({ identifier, token }) {
      const index = mockDb.verificationTokens.findIndex(
        (t) => t.identifier === identifier && t.token === token
      );
      if (index === -1) return null;
      const [deleted] = mockDb.verificationTokens.splice(index, 1);
      return deleted;
    },
    async createUser(user) {
      const newUser = {
        id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: user.name || "Default User",
        email: user.email,
        emailVerified: user.emailVerified || null,
        image: user.image || null,
      };
      mockDb.users.push(newUser);
      return newUser;
    },
    async getUser(id) {
      return mockDb.users.find((u) => u.id === id) || null;
    },
    async getUserByEmail(email) {
      const user = mockDb.users.find((u) => u.email === email);
      if (!user) return null;
      const accounts = mockDb.accounts.filter((a) => a.userId === user.id);
      return {
        ...user,
        accounts,
      };
    },
    async getUserByAccount({ providerAccountId, provider }) {
      const account = mockDb.accounts.find(
        (a) => a.providerAccountId === providerAccountId && a.provider === provider
      );
      if (!account) return null;
      return mockDb.users.find((u) => u.id === account.userId) || null;
    },
    async updateUser(user) {
      const index = mockDb.users.findIndex((u) => u.id === user.id);
      if (index === -1) return null;
      mockDb.users[index] = { ...mockDb.users[index], ...user };
      return mockDb.users[index];
    },
    async linkAccount(account) {
      const newAccount = {
        id: `acc-${Date.now()}`,
        userId: account.userId,
        provider: account.provider,
        type: account.type,
        providerAccountId: account.providerAccountId,
        access_token: account.access_token || null,
        expires_at: account.expires_at || null,
        refresh_token: account.refresh_token || null,
        id_token: account.id_token || null,
        scope: account.scope || null,
        session_state: account.session_state || null,
        token_type: account.token_type || null,
        password: account.extraData?.password || null,
      };
      mockDb.accounts.push(newAccount);
      return newAccount;
    },
    async createSession({ sessionToken, userId, expires }) {
      const newSession = {
        id: `sess-${Date.now()}`,
        sessionToken,
        userId,
        expires,
      };
      mockDb.sessions.push(newSession);
      return newSession;
    },
    async getSessionAndUser(sessionToken) {
      const session = mockDb.sessions.find((s) => s.sessionToken === sessionToken);
      if (!session) return null;
      const user = mockDb.users.find((u) => u.id === session.userId);
      if (!user) return null;
      return { session, user };
    },
    async updateSession(session) {
      const index = mockDb.sessions.findIndex((s) => s.sessionToken === session.sessionToken);
      if (index === -1) return null;
      mockDb.sessions[index] = { ...mockDb.sessions[index], ...session };
      return mockDb.sessions[index];
    },
    async deleteSession(sessionToken) {
      mockDb.sessions = mockDb.sessions.filter((s) => s.sessionToken !== sessionToken);
    },
    async unlinkAccount(partialAccount) {
      const { provider, providerAccountId } = partialAccount;
      mockDb.accounts = mockDb.accounts.filter(
        (a) => !(a.providerAccountId === providerAccountId && a.provider === provider)
      );
    },
    async deleteUser(userId) {
      mockDb.users = mockDb.users.filter((u) => u.id !== userId);
      mockDb.sessions = mockDb.sessions.filter((s) => s.userId !== userId);
      mockDb.accounts = mockDb.accounts.filter((a) => a.userId !== userId);
    },
  };
}
