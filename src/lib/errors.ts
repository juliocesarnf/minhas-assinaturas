const AWS_ERROR_MESSAGES: Record<string, string> = {
  NotAuthorizedException: 'E-mail ou senha incorretos.',
  UsernameExistsException: 'Já existe uma conta cadastrada com esse e-mail.',
  UserNotFoundException: 'Não encontramos uma conta com esse e-mail.',
  UserNotConfirmedException: 'Confirme seu e-mail antes de entrar.',
  CodeMismatchException: 'Código de confirmação inválido.',
  ExpiredCodeException: 'Código de confirmação expirado. Solicite um novo.',
  InvalidPasswordException: 'A senha não atende aos requisitos mínimos.',
  InvalidParameterException: 'Dados inválidos. Verifique os campos e tente novamente.',
  LimitExceededException: 'Muitas tentativas. Tente novamente mais tarde.',
  TooManyRequestsException: 'Muitas tentativas. Tente novamente mais tarde.',
  ResourceNotFoundException: 'Recurso não encontrado.',
  AccessDeniedException: 'Você não tem permissão para executar essa ação.',
  ProvisionedThroughputExceededException: 'Muitas solicitações agora. Tente novamente em instantes.',
  NetworkError: 'Sem conexão com a internet. Verifique sua rede.',
}

const PASSWORD_POLICY_MESSAGES: [match: string, translated: string][] = [
  ['not long enough', 'A senha precisa ter no mínimo 8 caracteres.'],
  ['must have uppercase characters', 'A senha precisa ter ao menos uma letra maiúscula.'],
  ['must have lowercase characters', 'A senha precisa ter ao menos uma letra minúscula.'],
  ['must have numeric characters', 'A senha precisa ter ao menos um número.'],
  ['must have symbol characters', 'A senha precisa ter ao menos um caractere especial (ex: !@#$%).'],
]

function translatePasswordPolicyMessage(message: string): string | undefined {
  const lower = message.toLowerCase()
  return PASSWORD_POLICY_MESSAGES.find(([match]) => lower.includes(match))?.[1]
}

export function getErrorMessage(err: unknown): string {
  const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : undefined
  const message = err instanceof Error ? err.message : undefined

  if (name === 'InvalidPasswordException' && message) {
    return translatePasswordPolicyMessage(message) ?? AWS_ERROR_MESSAGES.InvalidPasswordException
  }

  if (name && name in AWS_ERROR_MESSAGES) {
    return AWS_ERROR_MESSAGES[name]
  }
  if (message) {
    return message
  }
  return 'Ocorreu um erro inesperado. Tente novamente.'
}
