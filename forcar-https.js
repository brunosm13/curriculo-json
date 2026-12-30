// Leva quem chega por http para https, no domínio inteiro.
//
// O programa não vê o https direto: quem fala com o visitante é o nginx da
// KingHost, que conta como a pessoa chegou no cabeçalho X-Forwarded-Proto.
// Sem esse cabeçalho não há como saber, e o pedido segue sem redirecionar:
// assim o site nunca fica redirecionando por falta dele.
//
// 308 é o definitivo e conserva o método. Com o no-store abaixo, o navegador não
// o guarda, e dá para desfazer na hora.
const CODIGO = 308;

const DOMINIOS = ['brunosmacario.com.br', 'www.brunosmacario.com.br'];

export default function forcarHttps(req, res, next) {
    const chegouPor = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    const dominio = (req.headers.host || '').split(':')[0].toLowerCase();
    const redireciona = chegouPor === 'http'
        && DOMINIOS.includes(dominio)               // não leva para site de outra pessoa
        && req.originalUrl.startsWith('/')
        && !req.path.startsWith('/.well-known/');   // usado para renovar o certificado
    if (!redireciona) return next();

    return res.set('Cache-Control', 'no-store').redirect(CODIGO, `https://${dominio}${req.originalUrl}`);
}
