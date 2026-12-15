// Same rule as RegexPattern.Password on the backend, checked here first so the user
// sees what is missing before sending the form.
// "key" points to auth.passwordRules.<key> in the language files.
export const PASSWORD_RULES = [
  { key: "length", test: (p) => p.length >= 8 },
  { key: "upper", test: (p) => /[A-Z]/.test(p) },
  { key: "lower", test: (p) => /[a-z]/.test(p) },
  { key: "digit", test: (p) => /[0-9]/.test(p) },
  { key: "symbol", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export const isStrongPassword = (password) => PASSWORD_RULES.every((rule) => rule.test(password));
