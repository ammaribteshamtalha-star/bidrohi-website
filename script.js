document.addEventListener('DOMContentLoaded', () => {
    // ১. আবেদন ফর্মের সাইজ ও স্ট্যাটাস হ্যান্ডলার
    const form = document.getElementById('applicationForm');
    const photoInput = document.getElementById('photo');
    const statusEl = document.getElementById('formStatus');

    if (form) {
        form.addEventListener('submit', (event) => {
            const file = photoInput && photoInput.files ? photoInput.files[0] : null;
            if (file && file.size > 5 * 1024 * 1024) {
                event.preventDefault();
                if (statusEl) {
                    statusEl.textContent = 'ছবির সাইজ ৫ MB-এর কম হতে হবে। অনুগ্রহ করে ছোট ছবি নির্বাচন করুন।';
                    statusEl.style.color = '#b91c1c';
                }
                return;
            }

            if (statusEl) {
                statusEl.textContent = 'আবেদন পাঠানো হচ্ছে... (প্রথমবার লাইভ সার্ভারে জমা দিলে bidrohi)';
                statusEl.style.color = '#064e3b';
            }
        });
    }

    // ২. দায়িত্বশীল বৃন্দ কার্ডের ছবি যাচাই ও মনোগ্রাম সমন্বয়
    const expectedImages = [
        'images/director.png',
        'images/assistant-director.png',
        'images/publicity-secretary.png',
        'images/literature-secretary.png'
    ];

    const memberWraps = document.querySelectorAll('.member-img-wrap');
    memberWraps.forEach((wrap) => {
        const img = wrap.querySelector('img');
        if (!img) return;

        const showImage = () => {
            img.style.display = 'block';
            img.style.opacity = '1';
            wrap.classList.add('has-photo');
        };

        const showFallback = () => {
            img.style.display = 'none';
            wrap.classList.remove('has-photo');
            console.warn('ছবি লোড হয়নি:', img.getAttribute('src'));
        };

        if (img.complete && img.naturalWidth > 0) {
            showImage();
        } else if (img.complete) {
            showFallback();
        }

        img.addEventListener('load', showImage);
        img.addEventListener('error', showFallback);
    });

    // ৩. কনসোলে দ্রুত চেকের জন্য হেল্পার (প্রয়োজনে ব্যবহারযোগ্য)
    window.bidrohiCheckImages = () => {
        const currentSrcs = Array.from(document.querySelectorAll('.member-img-wrap img')).map(
            (el) => el.getAttribute('src')
        );
        return {
            expected: expectedImages,
            found: currentSrcs
        };
    };

    // ৪. বিকাশ নম্বর কপি করার বাটন
    const copyBkashBtn = document.querySelector('.copy-bkash-btn');
    const copyFeedback = document.querySelector('.copy-feedback');

    if (copyBkashBtn) {
        copyBkashBtn.addEventListener('click', async () => {
            const number = copyBkashBtn.getAttribute('data-bkash') || '01805110813';
            try {
                await navigator.clipboard.writeText(number);
                if (copyFeedback) {
                    copyFeedback.textContent = 'বিকাশ নম্বর কপি হয়েছে।';
                }
            } catch {
                if (copyFeedback) {
                    copyFeedback.textContent = 'নম্বর: ' + number;
                }
            }
        });
    }
});
const form = document.querySelector('#apply form') || document.querySelector('form');
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYED_ID/exec';

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Apps Script Web App-এর জন্য সাধারণত লাগে
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      alert('আবেদনটি সফলভাবে জমা হয়েছে। PDF ইমেইলে পাঠানো হচ্ছে।');
      form.reset();
    } catch (err) {
      alert('জমা দিতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  });
}
const BIDROHI_SCRIPT_URL =
  typeof APPS_SCRIPT_URL !== 'undefined'
    ? APPS_SCRIPT_URL
    : 'https://script.google.com/macros/s/AKfycbx8FdC4uibvo1UIdf5uAoikuFBy9jsgSSSHXKsEq3cgOPgLOgnhI2ZqWM0Mi61kMZgK/exec';

const BIDROHI_NOTICE_DEFAULT_LINK =
  'https://ammaribteshamtalha-star.github.io/bidrohi-website/#notices';

async function sendBidrohiPayload(payload) {
  await fetch(BIDROHI_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

async function registerMemberInSheet(memberData = {}) {
  await sendBidrohiPayload({
    type: 'member_application',
    name: memberData.name || '',
    email: memberData.email || '',
    phone: memberData.phone || '',
    address: memberData.address || '',
    department: memberData.department || ''
  });
}

async function notifyMembersAboutNotice(noticeData = {}) {
  await sendBidrohiPayload({
    type: 'publish_notice',
    title: noticeData.title || 'নতুন বিজ্ঞপ্তি',
    body: noticeData.body || '',
    link: noticeData.link || BIDROHI_NOTICE_DEFAULT_LINK
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const noticeForm =
    document.querySelector('#noticeForm') ||
    document.querySelector('form[data-bidrohi="notice"]');

  if (noticeForm && !noticeForm.dataset.bidrohiNoticeBound) {
    noticeForm.dataset.bidrohiNoticeBound = 'true';
    noticeForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const submitBtn = noticeForm.querySelector('button[type="submit"], input[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const fd = new FormData(noticeForm);
        const title = String(fd.get('title') || '').trim();
        const body = String(fd.get('body') || fd.get('message') || '').trim();
        const link = String(fd.get('link') || BIDROHI_NOTICE_DEFAULT_LINK).trim();

        await notifyMembersAboutNotice({ title, body, link });

        alert('বিজ্ঞপ্তি পাঠানো হয়েছে (ইমেইল ও WhatsApp লিংক আপডেট হয়েছে)।');
        noticeForm.reset();
      } catch (err) {
        alert('বিজ্ঞপ্তি পাঠাতে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
