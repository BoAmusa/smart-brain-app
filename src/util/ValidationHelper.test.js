import { isValidEmail, isValidName } from "./ValidationHelper";

it.each(["ann@mail.com", "sam@mail.com", "bo.smith@news.co.uk", "s@s.es"])(
  "accepts the email %s",
  (email) => expect(isValidEmail.test(email)).toBe(true)
);

it.each(["", "sam", "sam@mail", "sam@@mail.com", "sam smith@mail.com", "@mail.com"])(
  "rejects the email %p",
  (email) => expect(isValidEmail.test(email)).toBe(false)
);

it.each(["Ann", "Bo Smith"])("accepts the name %s", (name) =>
  expect(isValidName.test(name)).toBe(true)
);

it.each(["", "   "])("rejects the name %p", (name) =>
  expect(isValidName.test(name)).toBe(false)
);
