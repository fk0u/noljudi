// content.js - inject warning overlay on blocked pages
(() => {
    const params = new URLSearchParams(window.location.search);
    const domain = params.get('domain');
    const lock = params.get('lock');

    const wrapper = document.createElement('div');
    wrapper.style.position = 'fixed';
    wrapper.style.inset = '0';
    wrapper.style.zIndex = '2147483647';
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.justifyContent = 'center';
    wrapper.style.background = 'linear-gradient(135deg, rgba(15,23,42,0.95), rgba(127,29,29,0.9))';
    wrapper.style.backdropFilter = 'blur(6px)';
    wrapper.style.fontFamily = 'Inter, system-ui, sans-serif';

    const card = document.createElement('div');
    card.style.maxWidth = '520px';
    card.style.width = '90%';
    card.style.background = '#0f172a';
    card.style.border = '1px solid rgba(248,113,113,0.4)';
    card.style.borderRadius = '16px';
    card.style.padding = '24px';
    card.style.boxShadow = '0 20px 60px rgba(0,0,0,0.45)';
    card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;color:#f87171;font-weight:800;font-size:22px;">
            <span style="width:12px;height:12px;border-radius:50%;background:#f87171;box-shadow:0 0 12px rgba(248,113,113,0.7);"></span>
            NolJudi - Akses Diblokir
        </div>
        <p style="color:#cbd5e1;margin:12px 0 8px;font-size:15px;line-height:1.6;">
            ${lock ? 'Mode kunci 24 jam aktif. Semua akses web dihentikan sementara.' : 'Situs ini terindikasi judi online dan diblokir demi keamanan Anda.'}
        </p>
        <div style="color:#94a3b8;font-size:13px;margin-bottom:16px;">
            ${domain ? `Target: <span style="color:#f8fafc;font-weight:700">${domain}</span>` : 'Tetap waspada dan hindari konten berbahaya.'}
        </div>
        <a href="https://aduankonten.id" target="_blank" style="display:inline-block;padding:10px 14px;background:#ef4444;color:white;border-radius:10px;text-decoration:none;font-weight:700;">Laporkan Kesalahan</a>
    `;

    wrapper.appendChild(card);
    document.documentElement.appendChild(wrapper);
})();
