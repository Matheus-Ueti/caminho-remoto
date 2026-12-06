<#-- Tela "Entrar" (Entrar.dc.html). -->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password') displayInfo=realm.password && realm.registrationAllowed && !registrationDisabled??; section>
    <#if section = "header">
        <p class="cr-anotacao">bom te ver por aqui</p>
        <h1 class="cr-titulo">Entrar</h1>
        <p class="cr-subtitulo">Use o e-mail e a senha da sua conta.</p>
    <#elseif section = "form">
        <#assign temErro = messagesPerField.existsError('username','password')>
        <#if temErro>
            <div id="erro-login" class="cr-alerta cr-alerta-error" role="alert">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>
                <span>${kcSanitize(messagesPerField.getFirstError('username','password'))?no_esc}</span>
            </div>
        </#if>

        <#if realm.password>
            <form id="kc-form-login" class="cr-formulario" action="${url.loginAction}" method="post" novalidate>
                <#if usernameHidden??>
                    <p class="cr-ajuda">Entrando como <strong>${(auth.attemptedUsername)!''}</strong>.</p>
                <#else>
                    <div class="cr-campo">
                        <label for="username" class="cr-rotulo">E-mail</label>
                        <input id="username" name="username" type="email" value="${(login.username)!''}"
                               class="cr-entrada-de-texto<#if temErro> cr-com-erro</#if>"
                               autocomplete="username" inputmode="email" autofocus
                               <#if temErro>aria-invalid="true" aria-describedby="erro-login"</#if>>
                    </div>
                </#if>

                <div class="cr-campo">
                    <div class="cr-linha-do-rotulo">
                        <label for="password" class="cr-rotulo">Senha</label>
                        <#-- "Esqueci minha senha" só aparece quando houver servidor de e-mail (realm.resetPasswordAllowed). -->
                        <#if realm.resetPasswordAllowed>
                            <a href="${url.loginResetCredentialsUrl}" class="cr-link-pequeno">Esqueci minha senha</a>
                        </#if>
                    </div>
                    <input id="password" name="password" type="password"
                           class="cr-entrada-de-texto<#if temErro> cr-com-erro</#if>"
                           autocomplete="current-password"
                           <#if temErro>aria-invalid="true" aria-describedby="erro-login"</#if>>
                </div>

                <input type="hidden" id="id-hidden-input" name="credentialId" value="${(auth.selectedCredential)!''}">
                <button type="submit" name="login" id="kc-login" class="cr-botao cr-botao-principal cr-largura-total">Entrar</button>
            </form>
        </#if>
    <#elseif section = "info">
        Ainda não tem conta? <a href="${url.registrationUrl}" class="cr-link-forte">Criar conta grátis</a>
    </#if>
</@layout.registrationLayout>
