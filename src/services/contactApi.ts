import { ContactApiResponse, ContactFormData } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const CONTACT_ENDPOINT = API_BASE_URL ? `${API_BASE_URL}/send` : '/api/send';
const REQUEST_TIMEOUT_MS = 15_000;

export async function sendContactMessage(
  payload: ContactFormData
): Promise<ContactApiResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | Partial<ContactApiResponse>
      | null;

    if (!response.ok) {
      throw new Error(
        data?.message || 'No se pudo enviar el mensaje. Intenta nuevamente.'
      );
    }

    return {
      message: data?.message || 'Mensaje enviado correctamente.',
    };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(
        'La solicitud tardó demasiado. Verifica tu conexión e intenta de nuevo.'
      );
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Ocurrió un error inesperado al enviar el mensaje.');
  } finally {
    window.clearTimeout(timeoutId);
  }
}
