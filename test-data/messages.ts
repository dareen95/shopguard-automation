export const ERRORS = {
  login: {
    mismatch: 'Username and password do not match any user in this service',
    usernameRequired: 'Username is required',
    passwordRequired: 'Password is required',
    lockedOut: 'Sorry, this user has been locked out.',
    notLoggedIn: (path: string) => `You can only access '${path}' when you are logged in`,
  },
  checkout: {
    firstNameRequired: 'Error: First Name is required',
    lastNameRequired: 'Error: Last Name is required',
    postalCodeRequired: 'Error: Postal Code is required',
  },
} as const;

export const CUSTOMER = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '12345',
};
