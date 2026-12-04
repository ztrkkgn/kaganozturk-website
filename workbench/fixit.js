/**
 * Multi-Ticket L2 Helpdesk Simulator (fixit.exe)
 * -------------------------------------------------------------------------
 * Features 3 realistic IT Operations scenarios (ChromeOS, Entra ID, VDI/VPN)
 * in both English and Turkish, tracks solved queue progress, plays optional
 * retro sound cues, and prints full Incident Resolution Receipts to print.exe.
 */

import { getLang } from '../extras/i18n.js';
import { playSound } from '../extras/sound.js';

const TICKETS = [
  {
    id: 'INC-1042',
    tag: 'ChromeOS',
    title: {
      en: 'Company app access denied',
      tr: 'Şirket uygulaması erişimi reddedildi',
    },
    report: {
      en: 'Several people can sign in to their managed Chromebooks, but the company app rejects their devices. The service desk has not identified the scope yet.',
      tr: 'Birkaç kullanıcı yönetilen Chromebook cihazlarında oturum açabiliyor ancak şirket uygulaması cihazlarını reddediyor. Servis masası henüz kapsamı belirlemedi.',
    },
    resolutionTitle: {
      en: 'Device trust policy restored',
      tr: 'Cihaz güven politikası geri yüklendi',
    },
    resolutionNotes: {
      en: [
        'The enrollment move left the new device group without the policy the app needed to recognize trusted devices.',
        'Recovery was confirmed on affected devices while a known-good device continued to work.',
      ],
      tr: [
        'Kayıt sırasındaki birim (OU) taşıması, yeni cihaz grubunu uygulamanın güvenilir cihazları tanıması için gereken politikadan mahrum bırakmıştı.',
        'Sağlam bir cihaz çalışmaya devam ederken etkilenen cihazlarda erişimin geri döndüğü doğrulandı.',
      ],
    },
    steps: [
      {
        title: { en: 'Scope the incident', tr: 'Olayın kapsamını belirle' },
        prompt: { en: 'What would you check first?', tr: 'İlk olarak neyi kontrol edersin?' },
        choices: [
          {
            title: { en: 'Compare affected and working users and devices', tr: 'Etkilenen ve sorunsuz çalışan kullanıcı/cihazları karşılaştır' },
            recommended: true,
            explanation: {
              en: 'A small comparison can show whether the failure follows a user, a device group, or the app itself.',
              tr: 'Küçük bir karşılaştırma hatanın kullanıcıyı mı, cihaz grubunu mu yoksa uygulamanın kendisini mi takip ettiğini hızla gösterir.',
            },
          },
          {
            title: { en: 'Check the office network for an outage', tr: 'Ofis ağında kesinti olup olmadığını kontrol et' },
            explanation: {
              en: 'A network check is reasonable if reachability fails. Here the app responds with a device-specific error, so compare affected and working requests first.',
              tr: 'Erişim hiç yoksa ağ kontrolü mantıklıdır. Burada uygulama cihaza özel bir hata döndürdüğü için önce çalışan ve etkilenen istekleri kıyaslamak daha hızlı sonuç verir.',
            },
          },
          {
            title: { en: 'Ask everyone affected to reset their password', tr: 'Etkilenen herkesten parolasını sıfırlamasını iste' },
            explanation: {
              en: 'The users can already sign in. A reset adds work before you know whether the issue follows the account.',
              tr: 'Kullanıcılar zaten oturum açabiliyor. Sorunun hesaptan kaynaklandığını doğrulamadan parola sıfırlamak gereksiz iş yükü oluşturur.',
            },
          },
        ],
        finding: {
          en: 'The same account succeeds on a known-good Chromebook. Every failing device is in the newly enrolled group.',
          tr: 'Aynı hesap sağlam bir Chromebook’ta sorunsuz çalışıyor. Hata alan tüm cihazlar yeni kaydedilen grupta yer alıyor.',
        },
      },
      {
        title: { en: 'Find the difference', tr: 'Farkı tespit et' },
        prompt: { en: 'Where would you look for evidence now?', tr: 'Şimdi kanıt için nereye bakarsın?' },
        choices: [
          {
            title: { en: 'Clear the browser cache on one failing device', tr: 'Hata veren bir cihazda tarayıcı önbelleğini temizle' },
            explanation: {
              en: 'That can help with a stale session, but the shared enrollment group gives you a stronger lead to check first.',
              tr: 'Eski bir oturumda işe yarayabilir; ancak ortak kayıt grubu çok daha güçlü bir ilk ipucudur.',
            },
          },
          {
            title: { en: 'Compare applied device policies and recent changes', tr: 'Uygulanan cihaz politikalarını ve son değişiklikleri karşılaştır' },
            recommended: true,
            explanation: {
              en: 'A side-by-side policy check narrows the search to changes that could explain the affected group.',
              tr: 'Yan yana politika karşılaştırması, etkilenen grubu açıklayabilecek değişikliklere doğrudan odaklanmanı sağlar.',
            },
          },
          {
            title: { en: 'Review the app provider’s status page', tr: 'Uygulama sağlayıcısının durum sayfasını incele' },
            explanation: {
              en: 'A status page can flag a broader incident. Access from known-good devices makes the local policy difference more useful here.',
              tr: 'Durum sayfası genel kesintiyi gösterir. Sağlam cihazlardan erişim olması burada yerel politika farkını daha kritik kılar.',
            },
          },
        ],
        finding: {
          en: 'The new group is missing a device policy that supplies the trust signal required by the app. The change record shows that the group was moved during enrollment.',
          tr: 'Yeni grupta uygulamanın beklediği güven sinyalini sağlayan cihaz politikası eksik. Değişiklik kaydı grubun kayıt sırasında taşındığını gösteriyor.',
        },
      },
      {
        title: { en: 'Verify recovery', tr: 'İyileşmeyi doğrula' },
        prompt: { en: 'The approved policy was restored. How would you confirm the fix?', tr: 'Onaylı politika geri yüklendi. Çözümü nasıl doğrularsın?' },
        choices: [
          {
            title: { en: 'Close the ticket when policy sync completes', tr: 'Politika senkronizasyonu bitince bileti hemen kapat' },
            explanation: {
              en: 'A sync confirms that the device received the policy. The original app workflow still needs to succeed.',
              tr: 'Senkronizasyon politikanın cihaza ulaştığını gösterir; ancak asıl uygulama akışının da çalıştığını doğrulamak gerekir.',
            },
          },
          {
            title: { en: 'Roll the policy out to every device group immediately', tr: 'Politikayı anında tüm cihaz gruplarına dağıt' },
            explanation: {
              en: 'The evidence points to a specific group. Expanding the change would introduce risk for devices that already work.',
              tr: 'Kanıtlar belirli bir grubu işaret ediyor. Değişikliği genişletmek halihazırda çalışan cihazlar için gereksiz risk oluşturur.',
            },
          },
          {
            title: { en: 'Confirm the policy and retest access with affected users', tr: 'Politikayı kontrol et ve etkilenen kullanıcılarla erişimi yeniden test et' },
            recommended: true,
            explanation: {
              en: 'Confirm what the device received, then verify the original symptom with a representative set of affected users.',
              tr: 'Cihazın aldığı politikayı teyit et, ardından etkilenen temsili kullanıcılarla gerçek erişimi doğrula.',
            },
          },
        ],
        finding: {
          en: 'A pilot device receives the policy and opens the app. A second affected user confirms recovery, and a known-good device still works.',
          tr: 'Pilot cihaz politikayı alıyor ve uygulamayı açıyor. İkinci bir kullanıcı da erişimi doğruluyor; sağlam cihaz sorunsuz çalışmaya devam ediyor.',
        },
      },
    ],
  },
  {
    id: 'INC-1089',
    tag: 'Entra ID',
    title: {
      en: 'Entra ID sign-in loop after role change',
      tr: 'Rol değişikliği sonrası Entra ID oturum döngüsü',
    },
    report: {
      en: 'An employee moved from Support to Finance this morning. SSO succeeds for email and chat, but the Finance ERP redirects endlessly back to sign-in.',
      tr: 'Bir çalışan bu sabah Destek ekibinden Finans ekibine geçti. E-posta ve sohbette SSO çalışıyor ancak Finans ERP sürekli giriş ekranına geri yönlendiriyor.',
    },
    resolutionTitle: {
      en: 'Security group & Conditional Access aligned',
      tr: 'Güvenlik grubu ve Conditional Access hizalandı',
    },
    resolutionNotes: {
      en: [
        'The ERP required both an approved Entra security group assignment and Finance-tier MFA claim via Conditional Access.',
        'Adding the approved group and testing in a fresh browser session eliminated the redirect loop.',
      ],
      tr: [
        'ERP hem onaylı bir Entra güvenlik grubu ataması hem de Conditional Access üzerinden Finans seviyesi MFA doğrulaması gerektiriyordu.',
        'Onaylı grubun eklenmesi ve temiz bir tarayıcı oturumunda test edilmesi yönlendirme döngüsünü çözdü.',
      ],
    },
    steps: [
      {
        title: { en: 'Inspect sign-in telemetry', tr: 'Oturum açma kayıtlarını incele' },
        prompt: { en: 'Where do you start investigating?', tr: 'İncelemeye nereden başlarsın?' },
        choices: [
          {
            title: { en: 'Check Entra ID Sign-in logs and Enterprise App assignments for the user', tr: 'Kullanıcının Entra ID oturum kayıtlarını ve Kurumsal Uygulama atamalarını incele' },
            recommended: true,
            explanation: {
              en: 'Entra sign-in logs immediately reveal whether Conditional Access, MFA, or missing app assignment caused the rejection.',
              tr: 'Entra oturum kayıtları reddin Conditional Access, MFA veya eksik uygulama atamasından mı kaynaklandığını anında gösterir.',
            },
          },
          {
            title: { en: 'Re-image the user’s workstation', tr: 'Kullanıcının bilgisayarını sıfırla' },
            explanation: {
              en: 'Other SSO apps work fine, pointing to identity entitlement rather than an OS failure.',
              tr: 'Diğer SSO uygulamaları sorunsuz çalıştığı için sorun işletim sisteminden değil kimlik/yetki katmanından kaynaklanıyor.',
            },
          },
          {
            title: { en: 'Disable Conditional Access temporarily for Finance', tr: 'Finans ekibi için Conditional Access’i geçici olarak kapat' },
            explanation: {
              en: 'Relaxing security controls for a whole department violates zero-trust principles before the root cause is even known.',
              tr: 'Kök neden bilinmeden tüm departmanın güvenlik politikasını gevşetmek zero-trust ilkelerine aykırıdır.',
            },
          },
        ],
        finding: {
          en: 'Sign-in logs show authentication succeeds, followed by ERP error AADSTS50105: the user is not assigned a role via the required Finance security group.',
          tr: 'Oturum günlükleri kimlik doğrulamanın başarılı olduğunu ancak ERP’nin AADSTS50105 döndürdüğünü gösteriyor: kullanıcı gerekli Finans güvenlik grubuna atanmamış.',
        },
      },
      {
        title: { en: 'Validate approval & apply least privilege', tr: 'Onayı doğrula ve en az yetkiyle uygula' },
        prompt: { en: 'What is the cleanest next step?', tr: 'En doğru sonraki adım nedir?' },
        choices: [
          {
            title: { en: 'Grant Global Admin permissions for 10 minutes to test', tr: 'Test etmek için 10 dakikalığına Global Admin yetkisi ver' },
            explanation: {
              en: 'Never escalate privileges to test standard app access — it introduces severe security risk and hides the real group requirement.',
              tr: 'Standart uygulama erişimini test etmek için asla yetki yükseltilmez; hem güvenlik riski yaratır hem gerçek gereksinimi gizler.',
            },
          },
          {
            title: { en: 'Verify the approved transfer ticket and have the group owner add the user to the ERP group', tr: 'Onaylı transfer biletini doğrula ve grup sahibinin kullanıcıyı ERP grubuna eklemesini sağla' },
            recommended: true,
            explanation: {
              en: 'Follows change control, maintains clean audit logs, and also prompts cleanup of old Support-only groups.',
              tr: 'Değişiklik kontrolüne uyar, temiz denetim izi bırakır ve eski Destek gruplarının temizlenmesini de tetikler.',
            },
          },
          {
            title: { en: 'Assign the user directly to the app bypassing groups', tr: 'Grupları atlayarak kullanıcıyı doğrudan uygulamaya ata' },
            explanation: {
              en: 'Direct assignment creates orphan permissions that break offboarding automation later.',
              tr: 'Doğrudan atama, ileride işten çıkış otomasyonunu bozan sahipsiz yetkiler oluşturur.',
            },
          },
        ],
        finding: {
          en: 'Transfer ticket #TR-418 confirms manager approval. Group owner applies the Finance-ERP-User group and schedules removal of legacy L1 Support group.',
          tr: '#TR-418 numaralı transfer bileti yönetici onayını doğruluyor. Grup sahibi Finance-ERP-User grubunu ekliyor ve eski L1 Destek grubunun kaldırılmasını planlıyor.',
        },
      },
      {
        title: { en: 'Verify fresh token & permissions', tr: 'Yeni oturum token’ını ve izinleri doğrula' },
        prompt: { en: 'Group membership is updated. How do you verify?', tr: 'Grup üyeliği güncellendi. Nasıl doğrularsın?' },
        choices: [
          {
            title: { en: 'Ask the user to refresh the cached tab once', tr: 'Kullanıcıdan mevcut sekmeyi bir kez yenilemesini iste' },
            explanation: {
              en: 'Cached SAML/OIDC tokens often hold old group claims until a fresh authentication occurs.',
              tr: 'Önbellekteki SAML/OIDC token’ları yeni kimlik doğrulama yapılana kadar eski grup bilgilerini tutabilir.',
            },
          },
          {
            title: { en: 'Test in a fresh/incognito session and confirm expected Finance role scope', tr: 'Temiz/gizli bir oturumda test et ve beklenen Finans rol yetkilerini doğrula' },
            recommended: true,
            explanation: {
              en: 'Forces a fresh token containing the updated group claims and ensures the user lands with the right role — neither blocked nor over-privileged.',
              tr: 'Güncel grup bilgilerini içeren yeni bir token alınmasını sağlar ve kullanıcının doğru yetki kapsamıyla açtığını teyit eder.',
            },
          },
          {
            title: { en: 'Close immediately and wait for the user to reopen if needed', tr: 'Bileti hemen kapat, sorun sürerse kullanıcı yeniden açsın' },
            explanation: {
              en: 'Closing without confirming recovery increases ticket bounce rate and frustrates the user.',
              tr: 'Çözümü doğrulamadan kapatmak bilet tekrar açılma oranını artırır ve kullanıcı deneyimini düşürür.',
            },
          },
        ],
        finding: {
          en: 'In a fresh session, MFA completes cleanly, ERP loads with Finance-Analyst read/write scope, and audit notes are logged in the ticket.',
          tr: 'Temiz oturumda MFA sorunsuz tamamlanıyor, ERP Finans-Analist yetkisiyle açılıyor ve denetim notları bilete kaydediliyor.',
        },
      },
    ],
  },
  {
    id: 'INC-1104',
    tag: 'VDI / VPN',
    title: {
      en: 'VDI & internal portals fail over home VPN',
      tr: 'Ev VPN’inde VDI ve dahili portallar açılmıyor',
    },
    report: {
      en: 'Remote engineers connect to the corporate VPN with green status and can browse public sites, but internal dashboards and the VDI broker return NXDOMAIN.',
      tr: 'Uzaktan çalışan mühendisler kurumsal VPN’e bağlı görünüyor ve dış sitelere girebiliyor ancak dahili paneller ve VDI broker NXDOMAIN hatası veriyor.',
    },
    resolutionTitle: {
      en: 'Split-tunnel DNS priority restored',
      tr: 'Split-tunnel DNS önceliği düzeltildi',
    },
    resolutionNotes: {
      en: [
        'Local ISP IPv6 DNS resolvers were taking precedence over the corporate split-tunnel DNS suffix list.',
        'Restoring VPN DNS interface metric priority and flushing local cache resolved internal FQDNs immediately.',
      ],
      tr: [
        'Yerel ISS IPv6 DNS çözümleyicileri, kurumsal split-tunnel DNS sonek listesinin önüne geçiyordu.',
        'VPN DNS arayüz önceliğinin düzeltilmesi ve yerel önbelleğin temizlenmesi dahili FQDN çözümlemesini anında geri getirdi.',
      ],
    },
    steps: [
      {
        title: { en: 'Isolate routing vs. DNS', tr: 'Rota mı DNS mi ayır' },
        prompt: { en: 'What quick diagnostic separates DNS from tunnel routing?', tr: 'DNS sorununu tünel rotasından ayıran en hızlı test hangisidir?' },
        choices: [
          {
            title: { en: 'Compare nslookup for an internal FQDN against direct internal IP reachability', tr: 'Dahili bir FQDN için nslookup çıktısını doğrudan dahili IP erişimiyle karşılaştır' },
            recommended: true,
            explanation: {
              en: 'If the internal IP responds while hostname lookup hits a public/ISP resolver, you immediately isolate split-tunnel DNS.',
              tr: 'Dahili IP yanıt verirken alan adı sorgusu yerel ISS çözümleyicisine gidiyorsa split-tunnel DNS sorunu anında izole edilir.',
            },
          },
          {
            title: { en: 'Ask users to restart their home ISP modem', tr: 'Kullanıcılardan ev modemlerini yeniden başlatmasını iste' },
            explanation: {
              en: 'Rebooting the router might temporarily mask the symptom without revealing why VPN DNS suffixes failed.',
              tr: 'Modemi yeniden başlatmak VPN DNS soneklerinin neden devre dışı kaldığını göstermeden belirtiyi geçici olarak gizleyebilir.',
            },
          },
          {
            title: { en: 'Restart the production VDI broker cluster', tr: 'Üretimdeki VDI broker kümesini yeniden başlat' },
            explanation: {
              en: 'Office users can still reach the broker — restarting production infrastructure would cause an avoidable outage.',
              tr: 'Ofis kullanıcıları broker’a erişebiliyor; üretim altyapısını yeniden başlatmak gereksiz kesintiye yol açar.',
            },
          },
        ],
        finding: {
          en: 'Direct ping/TLS check to the internal VDI gateway IP succeeds over VPN, while nslookup queries the home ISP’s IPv6 DNS server instead of the corporate resolver.',
          tr: 'VPN üzerinden dahili VDI ağ geçidi IP’sine erişim başarılı; ancak nslookup kurumsal çözümleyici yerine ev ISS’sinin IPv6 DNS sunucusunu sorguluyor.',
        },
      },
      {
        title: { en: 'Verify VPN client DNS profile', tr: 'VPN istemci DNS profilini doğrula' },
        prompt: { en: 'How do you fix the resolver priority cleanly?', tr: 'Çözümleyici önceliğini temiz biçimde nasıl düzeltirsin?' },
        choices: [
          {
            title: { en: 'Hardcode every internal server into each user’s hosts file', tr: 'Tüm dahili sunucuları kullanıcıların hosts dosyasına elle yaz' },
            explanation: {
              en: 'Manual hosts edits drift quickly whenever internal IPs rotate and create future support debt.',
              tr: 'Manuel hosts düzenlemeleri dahili IP’ler değiştiğinde bozulur ve gelecekte destek borcu oluşturur.',
            },
          },
          {
            title: { en: 'Apply the approved VPN profile with explicit DNS interface metric & corporate suffix list, then flush DNS cache', tr: 'Açık DNS arayüz önceliği ve kurumsal sonek listesi içeren onaylı VPN profilini uygula, ardından DNS önbelleğini temizle' },
            recommended: true,
            explanation: {
              en: 'Fixes the root cause centrally across affected remote clients without breaking split-tunnel internet performance.',
              tr: 'Split-tunnel internet performansını bozmadan etkilenen uzak istemcilerdeki kök nedeni merkezi biçimde çözer.',
            },
          },
          {
            title: { en: 'Tell remote users to stay on mobile hotspot indefinitely', tr: 'Uzaktan çalışanlara süresiz mobil erişim noktası kullanmalarını söyle' },
            explanation: {
              en: 'A hotspot is only a temporary diagnostic comparison, not a sustainable fix.',
              tr: 'Mobil internet yalnızca geçici bir teşhis karşılaştırmasıdır, kalıcı çözüm değildir.',
            },
          },
        ],
        finding: {
          en: 'Pilot test with the updated VPN profile routes *.corp.internal queries to the corporate DNS server first while keeping public traffic local.',
          tr: 'Güncellenen VPN profiliyle yapılan pilot testte *.corp.internal sorguları önce kurumsal DNS’e giderken dış trafik yerelde kalıyor.',
        },
      },
      {
        title: { en: 'Confirm end-to-end resilience', tr: 'Uçtan uca kararlılığı doğrula' },
        prompt: { en: 'How do you confirm the fix holds up?', tr: 'Çözümün kalıcı olduğunu nasıl doğrularsın?' },
        choices: [
          {
            title: { en: 'Reconnect VPN on a pilot client, launch VDI & internal portal, and document the profile fix', tr: 'Pilot istemcide VPN’i yeniden bağla, VDI ve dahili portalı aç ve profil düzeltmesini dokümante et' },
            recommended: true,
            explanation: {
              en: 'Testing across a full disconnect/reconnect cycle ensures the DNS metric persists and leaves a clear runbook note for L1/L2.',
              tr: 'Tam bağlantı koparma/yeniden bağlama döngüsü DNS önceliğinin kalıcı olduğunu doğrular ve L1/L2 için temiz runbook notu bırakır.',
            },
          },
          {
            title: { en: 'Stop after a single successful nslookup', tr: 'Tek bir başarılı nslookup sonrası işlemi bitir' },
            explanation: {
              en: 'You still want to confirm TLS/SSO handshake to the VDI broker and stability after a reconnect.',
              tr: 'VDI broker TLS/SSO bağlantısını ve yeniden bağlanma sonrası kararlılığı da doğrulamak gerekir.',
            },
          },
          {
            title: { en: 'Force full-tunnel VPN for the entire company immediately', tr: 'Tüm şirket için anında tam tünel (full-tunnel) VPN zorunlu kıl' },
            explanation: {
              en: 'Over-correcting bandwidth routing can saturate VPN concentrators when only DNS suffix priority was broken.',
              tr: 'Yalnızca DNS sonek önceliği bozukken tüm trafiği tünele almak VPN ağ geçitlerini gereksiz yere doldurabilir.',
            },
          },
        ],
        finding: {
          en: 'After two reconnect cycles, VDI workspace and internal admin consoles resolve in <15ms and public video calls remain unaffected.',
          tr: 'İki yeniden bağlanma döngüsü sonrası VDI çalışma alanı ve dahili yönetim konsolları 15ms altında çözümleniyor, dış toplantılar etkilenmiyor.',
        },
      },
    ],
  },
];

export function initFixit(root) {
  if (!root) return;
  const doc = root.ownerDocument;
  let ticketIndex = 0;
  let stepIndex = 0;
  let recommendedCount = 0;
  let mode = 'step'; // 'step' | 'finding' | 'resolution'
  let lastChoice = null;
  const solvedMap = new Map(); // ticketId -> { score, total }

  function pick(obj) {
    const lang = getLang();
    return obj?.[lang] ?? obj?.en ?? '';
  }

  function element(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function button(label, className, action) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function selectTicket(idx) {
    ticketIndex = idx;
    stepIndex = 0;
    recommendedCount = 0;
    mode = 'step';
    lastChoice = null;
    playSound('click');
    render(true);
  }

  function render(focusHeading = false) {
    const lang = getLang();
    const ticket = TICKETS[ticketIndex];

    // Ticket Queue Picker
    const queue = element('div', 'fixit-queue');
    queue.setAttribute('role', 'group');
    queue.setAttribute('aria-label', lang === 'tr' ? 'Destek bilet kuyruğu' : 'Support ticket queue');
    TICKETS.forEach((tk, idx) => {
      const solved = solvedMap.has(tk.id);
      const label = `${solved ? '✓ ' : ''}${tk.id} · ${tk.tag}`;
      const btn = button(label, 'btn fixit-queue-btn' + (idx === ticketIndex ? ' active' : '') + (solved ? ' solved' : ''), () => selectTicket(idx));
      btn.setAttribute('aria-pressed', String(idx === ticketIndex));
      queue.append(btn);
    });

    const summary = element('div', 'fixit-ticket');
    summary.append(
      element(
        'p',
        'fixit-progress',
        lang === 'tr'
          ? `Simülasyon bileti · ${ticket.id} (${solvedMap.size}/${TICKETS.length} çözüldü)`
          : `Fictional support ticket · ${ticket.id} (${solvedMap.size}/${TICKETS.length} solved)`
      ),
      element('h2', '', pick(ticket.title)),
      element('p', '', pick(ticket.report))
    );

    const stage = element('div', 'fixit-stage');
    root.replaceChildren(queue, summary, stage);

    function addStageHeading(label, shouldFocus) {
      const heading = element('h3', '', label);
      heading.tabIndex = -1;
      stage.append(heading);
      if (shouldFocus) heading.focus();
    }

    if (mode === 'step') {
      const step = ticket.steps[stepIndex];
      const options = element('div', 'fixit-options');
      for (const choice of step.choices) {
        options.append(button(pick(choice.title), 'btn fixit-choice', () => {
          lastChoice = choice;
          if (choice.recommended) {
            recommendedCount += 1;
            playSound('click');
          } else {
            playSound('key');
          }
          mode = 'finding';
          render(true);
        }));
      }
      stage.append(
        element(
          'p',
          'fixit-progress',
          lang === 'tr'
            ? `Adım ${stepIndex + 1} / ${ticket.steps.length}`
            : `Step ${stepIndex + 1} of ${ticket.steps.length}`
        )
      );
      addStageHeading(pick(step.title), focusHeading);
      stage.append(element('p', '', pick(step.prompt)), options);
    } else if (mode === 'finding' && lastChoice) {
      const step = ticket.steps[stepIndex];
      const lastStep = stepIndex === ticket.steps.length - 1;
      const feedback = element('div', 'fixit-feedback');
      if (lastChoice.recommended) feedback.classList.add('fixit-feedback--recommended');
      feedback.append(
        element('p', '', pick(lastChoice.explanation)),
        element('p', 'fixit-finding', pick(step.finding))
      );

      const actions = element('div', 'fixit-actions');
      const nextLabel = lastStep
        ? (lang === 'tr' ? 'Çözümü incele' : 'Review resolution')
        : (lang === 'tr' ? 'Sonraki adım' : 'Next step');

      actions.append(button(nextLabel, 'btn def', () => {
        if (lastStep) {
          solvedMap.set(ticket.id, { score: recommendedCount, total: ticket.steps.length });
          mode = 'resolution';
          playSound('success');
        } else {
          stepIndex += 1;
          mode = 'step';
          playSound('click');
        }
        render(true);
      }));

      stage.append(
        element(
          'p',
          'fixit-progress',
          lang === 'tr'
            ? `Adım ${stepIndex + 1} / ${ticket.steps.length}`
            : `Step ${stepIndex + 1} of ${ticket.steps.length}`
        )
      );
      addStageHeading(
        lastChoice.recommended
          ? (lang === 'tr' ? 'Önerilen kontrol' : 'Recommended check')
          : (lang === 'tr' ? 'Sorunu daraltmanın başka bir yolu' : 'Another way to narrow this down'),
        focusHeading
      );
      stage.append(feedback, actions);
    } else if (mode === 'resolution') {
      const resTitle = pick(ticket.resolutionTitle);
      const resolution = element('div', 'fixit-resolution');
      for (const note of pick(ticket.resolutionNotes)) {
        resolution.append(element('p', '', note));
      }
      const scoreText = lang === 'tr'
        ? `${ticket.steps.length} adımda ${recommendedCount} önerilen kontrol seçildi · Kuyruk: ${solvedMap.size}/${TICKETS.length}`
        : `${recommendedCount} of ${ticket.steps.length} recommended checks selected · Queue: ${solvedMap.size}/${TICKETS.length}`;
      resolution.append(element('p', 'fixit-progress', scoreText));

      const actions = element('div', 'fixit-actions');
      const nextIdx = (ticketIndex + 1) % TICKETS.length;
      if (TICKETS.length > 1) {
        actions.append(button(
          lang === 'tr' ? `Sonraki bilet (${TICKETS[nextIdx].id})` : `Next ticket (${TICKETS[nextIdx].id})`,
          'btn def',
          () => selectTicket(nextIdx)
        ));
      }
      actions.append(button(lang === 'tr' ? 'Bileti tekrarla' : 'Replay ticket', 'btn', () => {
        stepIndex = 0;
        recommendedCount = 0;
        mode = 'step';
        lastChoice = null;
        render(true);
      }));

      const printTicket = element('button', 'btn', lang === 'tr' ? 'Bilet fişini yazdır' : 'Print ticket receipt');
      printTicket.type = 'button';
      printTicket.dataset.open = 'printer';
      printTicket.dataset.receipt = 'fixit';
      printTicket.dataset.ticket = `${ticket.id} — ${pick(ticket.title)}`;
      printTicket.dataset.resolution = resTitle;
      printTicket.dataset.summary = scoreText;
      printTicket.addEventListener('click', () => playSound('print'));
      actions.append(printTicket);

      stage.append(element('p', 'fixit-progress', lang === 'tr' ? 'Bilet çözüldü' : 'Ticket resolved'));
      addStageHeading(resTitle, focusHeading);
      stage.append(resolution, actions);
    }

    // Update fixit window status bar
    const statusBar = root.closest('#fixit')?.querySelector('.status');
    if (statusBar) {
      const spans = statusBar.querySelectorAll('span');
      if (spans[0]) {
        spans[0].textContent = lang === 'tr'
          ? `L2 Destek Simülatörü (${solvedMap.size}/${TICKETS.length})`
          : `L2 Support Simulator (${solvedMap.size}/${TICKETS.length})`;
      }
      if (spans[1]) {
        spans[1].textContent = ticket.id;
      }
    }
  }

  document.addEventListener('ko:langchange', () => render(false));
  render(false);
}
