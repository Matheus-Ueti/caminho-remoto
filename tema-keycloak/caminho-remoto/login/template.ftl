<#--
  Layout de todas as telas de login: colagem de papel ao fundo e um cartão branco por cima.
  O nome e a assinatura da macro seguem o tema "base", para as telas herdadas também usarem este layout.
-->
<#macro registrationLayout bodyClass="" displayInfo=false displayMessage=true displayRequiredFields=false others...>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>${msg("loginTitle", (realm.displayName!'Caminho Remoto'))}</title>
    <link rel="icon" href="${url.resourcesPath}/img/favicon.svg" type="image/svg+xml">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Courier+Prime:wght@400;700&family=Figtree:wght@400;500;600;700;800&display=swap">
    <link rel="stylesheet" href="${url.resourcesPath}/css/caminho-remoto.css">
</head>
<body class="${bodyClass}">
<div class="cr-tela">
    <div class="cr-colagem" aria-hidden="true">
        <div class="cr-camada cr-fundo-da-colagem"></div>
        <div class="cr-camada cr-nuvem-a"></div>
        <div class="cr-camada cr-nuvem-b"></div>
        <div class="cr-camada cr-raios"></div>
        <div class="cr-camada cr-brilhos"></div>
        <div class="cr-camada cr-capelo"></div>
    </div>
    <div class="cr-borda-baixo" aria-hidden="true"></div>

    <div class="cr-conteudo">
        <a class="cr-voltar" href="${properties.enderecoDoSite!'/'}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
            Voltar para o site
        </a>

        <div class="cr-centro">
            <main class="cr-papel-branco cr-entrada cr-cartao ${bodyClass}">
                <div class="cr-marca">
                    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#24282b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 29c6-2 9-5 8-9s3-7 8-7" stroke-dasharray="2.5 3.6"/><path d="M18 13l6-6 6 6v8H18z" fill="#e4b23d"/></svg>
                    Caminho Remoto
                </div>

                <#nested "header">

                <#if displayMessage && message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
                    <div class="cr-alerta cr-alerta-${message.type}" role="alert">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>
                        <span>${kcSanitize(message.summary)?no_esc}</span>
                    </div>
                </#if>

                <#nested "form">
                <#nested "socialProviders">

                <#if displayInfo>
                    <div class="cr-rodape-do-cartao">
                        <#nested "info">
                    </div>
                </#if>
            </main>
        </div>
    </div>
</div>
</body>
</html>
</#macro>
