<#-- Tela "Aviso", estado "a página expirou" (Aviso.dc.html). -->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=false; section>
    <#if section = "header">
        <div class="cr-selo cr-selo-mostarda cr-carimbo">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#24282b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>
        </div>
        <h1 class="cr-titulo cr-titulo-do-aviso">A página expirou</h1>
    <#elseif section = "form">
        <p class="cr-texto-do-aviso">Por segurança, a tela de login fecha depois de um tempo parada. É só entrar de novo.</p>
        <div class="cr-botoes">
            <a href="${url.loginRestartFlowUrl}" class="cr-botao cr-botao-principal">Entrar de novo</a>
            <a href="${properties.enderecoDoSite!'/'}" class="cr-botao cr-botao-secundario">Voltar para o site</a>
        </div>
    </#if>
</@layout.registrationLayout>
