import type { Employee } from '../types/audit';

/**
 * Initiates the B2B secure OAuth2 popup connection handshake for Google Workspace or Okta.
 */
export function initiateOAuthFlow(
  provider: 'okta' | 'google',
  onAuthorize: (token: string, records: Employee[]) => void,
  onCancel?: () => void
): void {
  const width = 500;
  const height = 620;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const popup = window.open(
    '',
    `${provider}-oauth`,
    `width=${width},height=${height},left=${left},top=${top},status=no,menubar=no,toolbar=no,resizable=no`
  );

  if (!popup) {
    alert('OAuth Popup blocked! Please enable popups in your browser settings to connect.');
    if (onCancel) onCancel();
    return;
  }

  const providerName = provider === 'okta' ? 'Okta Cloud Directory' : 'Google Workspace Admin';
  const accentColor = provider === 'okta' ? '#007dc1' : '#ea4335';
  const logoText = provider === 'okta' ? 'Okta' : 'G Suite';

  const consentHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Authorize GhostHunter AI</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: 'Outfit', sans-serif;
          background-color: #08080a;
          color: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          overflow: hidden;
        }
        .container {
          width: 85%;
          max-width: 400px;
          background: rgba(18, 18, 24, 0.7);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7);
          text-align: center;
        }
        .logo-box {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 54px;
          height: 54px;
          border-radius: 14px;
          background: ${accentColor}15;
          color: ${accentColor};
          font-weight: 800;
          font-size: 22px;
          margin-bottom: 20px;
          border: 1px solid ${accentColor}30;
          box-shadow: 0 0 15px ${accentColor}10;
        }
        h2 {
          font-size: 20px;
          margin: 0 0 10px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.02em;
        }
        p {
          font-size: 13px;
          color: #9ca3af;
          margin: 0 0 25px;
          line-height: 1.5;
        }
        .scope-list {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 14px;
          padding: 16px;
          text-align: left;
          margin-bottom: 30px;
        }
        .scope-title {
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          color: #6b7280;
          margin-bottom: 12px;
          letter-spacing: 0.08em;
        }
        .scope-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: 12px;
          color: #d1d5db;
          margin-bottom: 12px;
        }
        .scope-item:last-child {
          margin-bottom: 0;
        }
        .scope-bullet {
          color: ${accentColor};
          font-weight: bold;
          font-size: 14px;
          line-height: 1;
          margin-top: 2px;
        }
        .scope-desc {
          color: #6b7280;
          font-size: 11px;
          margin-top: 2px;
        }
        .btn-group {
          display: flex;
          gap: 12px;
        }
        button {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          outline: none;
        }
        .btn-deny {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #9ca3af;
        }
        .btn-deny:hover {
          background: rgba(255, 255, 255, 0.04);
          color: #fff;
          border-color: rgba(255, 255, 255, 0.15);
        }
        .btn-allow {
          background: ${accentColor};
          border: 1px solid ${accentColor};
          color: #fff;
          box-shadow: 0 4px 15px ${accentColor}30;
        }
        .btn-allow:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px ${accentColor}50;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo-box">${logoText.charAt(0)}</div>
        <h2>Connect to ${providerName}</h2>
        <p>GhostHunter AI is requesting authorized OAuth2 credentials to synchronize employee directory listings.</p>
        
        <div class="scope-list">
          <div class="scope-title">Requested Scopes</div>
          <div class="scope-item">
            <span class="scope-bullet">✓</span>
            <div><strong>directory.users.readonly</strong><div class="scope-desc">Read account credentials, role departments, and active directories.</div></div>
          </div>
          <div class="scope-item">
            <span class="scope-bullet">✓</span>
            <div><strong>directory.structure.read</strong><div class="scope-desc">Reconcile structural organizational units and job parameters.</div></div>
          </div>
        </div>

        <div class="btn-group">
          <button class="btn-deny" onclick="deny()">Deny access</button>
          <button class="btn-allow" onclick="authorize()">Authorize Handshake</button>
        </div>
      </div>

      <script>
        function deny() {
          window.opener.postMessage({ type: 'OAUTH_CANCEL', provider: '${provider}' }, '*');
          window.close();
        }
        function authorize() {
          const fakeToken = 'oauth_token_' + Math.random().toString(36).substr(2, 16);
          window.opener.postMessage({ type: 'OAUTH_SUCCESS', provider: '${provider}', token: fakeToken }, '*');
          window.close();
        }
      </script>
    </body>
    </html>
  `;

  popup.document.write(consentHtml);
  popup.document.close();

  const listener = (event: MessageEvent) => {
    if (event.data && event.data.type === 'OAUTH_SUCCESS' && event.data.provider === provider) {
      window.removeEventListener('message', listener);
      const syncedEmployees = getSimulatedDirectoryRecords(provider);
      onAuthorize(event.data.token, syncedEmployees);
    } else if (event.data && event.data.type === 'OAUTH_CANCEL' && event.data.provider === provider) {
      window.removeEventListener('message', listener);
      if (onCancel) onCancel();
    }
  };

  window.addEventListener('message', listener);
}

/**
 * Returns dynamic, high-fidelity personnel listings representing active directory handshakes.
 */
export function getSimulatedDirectoryRecords(provider: 'okta' | 'google'): Employee[] {
  const hireDateDefault = '2023-08-20';
  
  if (provider === 'okta') {
    return [
      {
        id: 'okta-sync-1',
        name: 'Jonathan Wick',
        email: 'j.wick@company.com',
        department: 'Operations',
        role: 'Security Architect',
        status: 'Terminated',
        hireDate: hireDateDefault,
        terminationDate: '2026-05-10',
      },
      {
        id: 'okta-sync-2',
        name: 'Elena Rostova',
        email: 'elena.r@company.com',
        department: 'Marketing',
        role: 'Creative Designer',
        status: 'Terminated',
        hireDate: hireDateDefault,
        terminationDate: '2026-05-15',
      },
      {
        id: 'okta-sync-3',
        name: 'David Vance',
        email: 'd.vance@company.com',
        department: 'Sales',
        role: 'Account Director',
        status: 'Terminated',
        hireDate: hireDateDefault,
        terminationDate: '2026-05-20',
      }
    ];
  } else {
    // Google Workspace directory
    return [
      {
        id: 'google-sync-1',
        name: 'Marcus Aurelius',
        email: 'marcus.a@company.com',
        department: 'Engineering',
        role: 'Principal Developer',
        status: 'Terminated',
        hireDate: hireDateDefault,
        terminationDate: '2026-05-01',
      },
      {
        id: 'google-sync-2',
        name: 'Cassius Clay',
        email: 'c.clay@company.com',
        department: 'Operations',
        role: 'Support Specialist',
        status: 'OnLeave',
        hireDate: hireDateDefault,
      }
    ];
  }
}
