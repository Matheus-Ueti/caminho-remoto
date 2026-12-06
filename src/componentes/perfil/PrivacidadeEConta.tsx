import { BotaoLink } from '@/componentes/ui/Botao'
import { BotaoEmBreve } from '@/componentes/ui/BotaoEmBreve'
import { ENDERECO_DA_CONTA_DE_LOGIN } from '@/configuracao/api'
import estilos from './Perfil.module.css'

/**
 * E-mail e senha ficam na conta de login (Keycloak).
 * DECISÃO EM ABERTO (LGPD): política de privacidade, "baixar meus dados" e "excluir conta".
 */
export function PrivacidadeEConta() {
  return (
    <section aria-labelledby="titulo-privacidade" className={`papel-creme ${estilos.secao}`}>
      <h2 id="titulo-privacidade" className={estilos.titulo}>
        Privacidade e conta
      </h2>
      <p className={estilos.apoio}>Seus dados são seus.</p>
      <div className={estilos.linhaDaConta}>
        <div className={estilos.textoDaConta}>
          <h3 className={estilos.tituloDaConta}>E-mail e senha</h3>
          <p className={estilos.descricaoDaConta}>São gerenciados na conta de login.</p>
        </div>
        <BotaoLink href={ENDERECO_DA_CONTA_DE_LOGIN} novaAba variante="secundario">
          Abrir conta de login
        </BotaoLink>
      </div>
      <div className={estilos.linhaDaConta}>
        <div className={estilos.textoDaConta}>
          <h3 className={estilos.tituloDaConta}>Baixar meus dados</h3>
          <p className={estilos.descricaoDaConta}>
            Receba uma cópia de tudo o que guardamos sobre você.
          </p>
        </div>
        <BotaoEmBreve motivo="Baixar os dados ainda não está disponível.">
          Baixar meus dados
        </BotaoEmBreve>
      </div>
      <div className={estilos.linhaDaConta}>
        <div className={estilos.textoDaConta}>
          <h3 className={`${estilos.tituloDaConta} ${estilos.perigo}`}>Excluir minha conta</h3>
          <p className={estilos.descricaoDaConta}>
            Apaga sua conta, seus certificados e seus dados. Não dá para desfazer.
          </p>
        </div>
        <BotaoEmBreve
          variante="perigoso"
          motivo="Excluir a conta ainda não está disponível por aqui."
        >
          Excluir conta
        </BotaoEmBreve>
      </div>
    </section>
  )
}
