export type AuthResult = {
  ok: boolean;
  message: string;
};

type StoredAccount = {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
};

const ACCOUNTS_KEY = "shine_bookshop_demo_accounts";
const SESSION_KEY = "shine_bookshop_demo_session";

async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function readAccounts(): StoredAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]") as StoredAccount[];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function registerAccount(
  name: string,
  email: string,
  password: string,
  phone?: string,
): Promise<AuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();

  if (accounts.some((account) => account.email === normalizedEmail)) {
    return { ok: false, message: "An account with this email already exists." };
  }

  accounts.push({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone?.trim() || undefined,
    passwordHash: await hashPassword(password),
  });
  writeAccounts(accounts);
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: name.trim(), email: normalizedEmail }));

  return { ok: true, message: "Account created successfully." };
}

export async function loginAccount(email: string, password: string): Promise<AuthResult> {
  const account = readAccounts().find(
    (item) => item.email === email.trim().toLowerCase(),
  );

  if (!account || account.passwordHash !== await hashPassword(password)) {
    return { ok: false, message: "Email or password is incorrect." };
  }

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ name: account.name, email: account.email }),
  );
  return { ok: true, message: "Signed in successfully." };
}

export function requestPasswordReset(identifier: string): AuthResult {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const exists = readAccounts().some(
    (account) =>
      account.email === normalizedIdentifier ||
      account.phone?.replace(/\s/g, "") === normalizedIdentifier.replace(/\s/g, ""),
  );

  return {
    ok: true,
    message: exists
      ? "If that account exists, password reset instructions are ready."
      : "If that account exists, password reset instructions have been sent.",
  };
}

export async function resetAccountPassword(
  identifier: string,
  password: string,
): Promise<AuthResult> {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts.find(
    (item) =>
      item.email === normalizedIdentifier ||
      item.phone?.replace(/\s/g, "") === normalizedIdentifier.replace(/\s/g, ""),
  );

  if (!account) {
    return { ok: false, message: "Account could not be found." };
  }

  account.passwordHash = await hashPassword(password);
  writeAccounts(accounts);
  return { ok: true, message: "Password updated successfully." };
}
