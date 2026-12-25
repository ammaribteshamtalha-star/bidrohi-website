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
