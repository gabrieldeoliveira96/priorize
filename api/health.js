export default function handler(_request, response) {
  response.status(200).json({
    ok: true,
    app: 'prioriza',
    runtime: 'node',
    pwa: true,
    version: '0.1.0'
  });
}
