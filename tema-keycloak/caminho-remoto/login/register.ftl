<#-- Tela "Criar conta" (Cadastro.dc.html). O e-mail é o nome de usuário (registrationEmailAsUsername). -->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('firstName','lastName','email','username','password','password-confirm') displayInfo=true; section>
    <#if section = "header">
        <p class="cr-anotacao">comece seu caminho</p>
        <h1 class="cr-titulo">Criar conta</h1>
        <p class="cr-subtitulo">É grátis. Com a conta você acompanha seus cursos, seus pontos e seus certificados.</p>
    <#elseif section = "form">
        <form id="kc-register-form" class="cr-formulario" action="${url.registrationAction}" method="post" novalidate>
            <div class="cr-duas-colunas">
                <@campo nome="firstName" rotulo="Nome" tipo="text" autocomplete="given-name"/>
                <@campo nome="lastName" rotulo="Sobrenome" tipo="text" autocomplete="family-name"/>
            </div>
            <@campo nome="email" rotulo="E-mail" tipo="email" autocomplete="email" modoDeDigitar="email"/>
            <#if !realm.registrationEmailAsUsername>
                <@campo nome="username" rotulo="Nome de usuário" tipo="text" autocomplete="username"/>
            </#if>
            <#if passwordRequired??>
                <@campo nome="password" rotulo="Senha" tipo="password" autocomplete="new-password" ajuda="Use pelo menos 8 caracteres."/>
                <@campo nome="password-confirm" rotulo="Confirme a senha" tipo="password" autocomplete="new-password"/>
            </#if>

            <#-- DECISÃO EM ABERTO: textos dos termos de uso e da política de privacidade. Sem endereço, a frase fica sem link. -->
            <p class="cr-termos">
                Ao criar sua conta, você concorda com os
                <#if properties.enderecoDosTermos?has_content><a href="${properties.enderecoDosTermos}">termos de uso</a><#else>termos de uso</#if>
                e a
                <#if properties.enderecoDaPrivacidade?has_content><a href="${properties.enderecoDaPrivacidade}">política de privacidade</a><#else>política de privacidade</#if>.
            </p>

            <button type="submit" class="cr-botao cr-botao-principal cr-largura-total">Criar conta</button>
        </form>
    <#elseif section = "info">
        Já tem conta? <a href="${url.loginUrl}" class="cr-link-forte">Entrar</a>
    </#if>
</@layout.registrationLayout>

<#-- Campo com rótulo, valor digitado de volta (menos senhas) e a mensagem de erro do Keycloak. -->
<#macro campo nome rotulo tipo autocomplete modoDeDigitar="" ajuda="">
    <#assign temErro = messagesPerField.existsError(nome)>
    <#assign descricoes = []>
    <#if temErro><#assign descricoes = descricoes + ["erro-" + nome]></#if>
    <#if ajuda?has_content><#assign descricoes = descricoes + ["ajuda-" + nome]></#if>
    <div class="cr-campo">
        <label for="${nome}" class="cr-rotulo">${rotulo}</label>
        <input id="${nome}" name="${nome}" type="${tipo}"
               class="cr-entrada-de-texto<#if temErro> cr-com-erro</#if>"
               autocomplete="${autocomplete}"
               <#if modoDeDigitar?has_content>inputmode="${modoDeDigitar}"</#if>
               <#if tipo != "password">value="${(profile.attributesByName[nome].value)!''}"</#if>
               <#if temErro>aria-invalid="true"</#if>
               <#if descricoes?has_content>aria-describedby="${descricoes?join(' ')}"</#if>>
        <#if temErro>
            <p id="erro-${nome}" class="cr-erro">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>
                <span>
                    ${kcSanitize(messagesPerField.get(nome))?no_esc}
                    <#if nome == "email" && messagesPerField.get(nome) == msg("emailExistsMessage")>
                        <a href="${url.loginUrl}">Entrar</a>
                    </#if>
                </span>
            </p>
        </#if>
        <#if ajuda?has_content>
            <p id="ajuda-${nome}" class="cr-ajuda">${ajuda}</p>
        </#if>
    </div>
</#macro>
