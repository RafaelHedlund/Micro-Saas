// ⚠️ Placeholder público
// Integrações externas removidas

export function handleWebhook(req, res) {
  return res.status(501).json({
    success: false,
    message: 'Webhook disabled in public repository',
  });
}
