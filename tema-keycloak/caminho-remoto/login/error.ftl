<#-- Tela "Aviso", estado "algo deu errado" (Aviso.dc.html). -->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=false; section>
    <#if section = "header">
        <div class="cr-selo cr-selo-azul cr-carimbo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#24282b" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>
        </div>
        <h1 class="cr-titulo cr-titulo-do-aviso">Algo deu errado</h1>
    <#elseif section = "form">
        <p class="cr-texto-do-aviso">Não conseguimos concluir o login agora. Tente de novo daqui a pouco.</p>
        <#if message?has_content>
            <p class="cr-detalhe">${kcSanitize(message.summary)?no_esc}</p>
        </#if>
        <div class="cr-botoes">
            <#-- /entrar no front recomeça o login pela API, com um fluxo novo. -->
            <a href="${properties.enderecoDoSite!''}/entrar" class="cr-botao cr-botao-principal">Entrar de novo</a>
            <a href="${properties.enderecoDoSite!'/'}" class="cr-botao cr-botao-secundario">Voltar para o site</a>
        </div>
    </#if>
</@layout.registrationLayout>
