// Same rule as RegexPattern.Password on the backend, checked here first so the user
// sees what is missing before sending the form.
export const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, label: "٨ حروف على الأقل" },
  { test: (p) => /[A-Z]/.test(p), label: "حرف إنجليزي كابيتال" },
  { test: (p) => /[a-z]/.test(p), label: "حرف إنجليزي سمول" },
  { test: (p) => /[0-9]/.test(p), label: "رقم" },
  { test: (p) => /[^A-Za-z0-9]/.test(p), label: "رمز زي ! @ #" },
];

export const isStrongPassword = (password) => PASSWORD_RULES.every((rule) => rule.test(password));
