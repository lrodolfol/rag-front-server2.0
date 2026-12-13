import {
  ASSISTANT_NAME,
  CONVERSATION_LABEL,
  TYPING_INDICATOR_LABEL,
  WELCOME_TITLE,
} from './chatbot-content';

describe('chatbot content', () => {
  it('should name the assistant RecomendaEuBot everywhere (FR-007)', () => {
    expect(ASSISTANT_NAME).toBe('RecomendaEuBot');
    expect(WELCOME_TITLE).toBe('👋 Olá! Eu sou o RecomendaEuBot');
    expect(TYPING_INDICATOR_LABEL).toBe('RecomendaEuBot está digitando');
    expect(CONVERSATION_LABEL).toBe('Conversa com o RecomendaEuBot');
  });
});
