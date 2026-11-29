export const AppPaths = {
  home: '',
  registerBusiness: 'cadastrar-negocio',
  chatbot: 'chatbot',
  register: 'register',
  login: 'login',
  dashboard: 'dashboard',
  newBusiness: 'dashboard/new',
  editBusiness: 'dashboard/edit',
  legacyEditBusiness: 'editar-negocio',
  deleteBusiness: 'excluir-negocio',
  emailConfirmation: ':clientIdentificationHash/confirmation-register/:keyHash',
  incompleteEmailConfirmation: ':clientIdentificationHash/confirmation-register',
  forgotPassword: 'forgot-password',
  resetPassword: 'reset-password',
  // A grafia `recuvery` vem do back-end e deve ser mantida.
  passwordResetLink: ':clientIdentificationHash/pass-recuvery/:keyHash',
  incompletePasswordResetLink: ':clientIdentificationHash/pass-recuvery',
} as const;

export const toRouterLink = (path: string): string => '/' + path;
