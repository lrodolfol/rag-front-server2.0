# Recuperação de senha

Funcionalidade de recuperação de senha para o cliente.


# Comportamento esperado
- O cliente deve ter a opção de recuperar a senha caso tenha esquecido.
- Criar link "Esqueci minha senha" na tela de login. Ao lado do botão de login, deve ter um link "Esqueci minha senha" que redireciona o cliente para a tela de recuperação de senha.
- Na tela de recuperação de senha, o cliente deve informar o e-mail cadastrado no sistema
- O frontend envia request para o backend que deve enviar um e-mail para o cliente com um link para redefinir a senha
- O link enviado no e-mail deve redirecionar o cliente para uma tela de redefinição de senha, onde ele poderá informar a nova senha.
- O cliente deve informar a nova senha e confirmar a nova senha. Elas devem ser identicas.
- O frontend envia request para o backend que deve atualizar a senha do cliente no sistema.

> Dados de payload e endereços para solicitar a recuperação de senha serão mostrados no plan.
