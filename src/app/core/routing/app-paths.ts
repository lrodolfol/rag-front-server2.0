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
} as const;

export const toRouterLink = (path: string): string => '/' + path;
