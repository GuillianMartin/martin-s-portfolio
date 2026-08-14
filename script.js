const aboutSection = document.getElementById("about");
const commissionSection = document.getElementById("commissionWork");
const personalSection = document.getElementById("personalWork");
const contactSection = document.getElementById("contact");

if (aboutSection) {
    fetch("about.html")
        .then(response => response.text())
        .then(data => {
            aboutSection.innerHTML = data;
            updateActiveNavLink();
        });
}

if (commissionSection && !commissionSection.querySelector(".commission-section")) {
    fetch("commission.html")
        .then(response => response.text())
        .then(data => {
            commissionSection.innerHTML = data;
            initCommissionGallery();
            updateActiveNavLink();
        });
}

if (personalSection) {
    fetch("personal.html")
        .then(response => response.text())
        .then(data => {
            personalSection.innerHTML = data;
            initCommissionGallery();
            updateActiveNavLink();
        });
}

if (contactSection) {
    fetch("contact.html")
        .then(response => response.text())
        .then(data => {
            contactSection.innerHTML = data;
            updateActiveNavLink();
        });
}

window.addEventListener("scroll", function () {
    let scrollPosition = window.scrollY;

    document.body.style.backgroundPosition =
        `center ${scrollPosition * 0.5}px`;
});

const content = document.getElementById("content");
const nav = document.querySelector("nav");

if (content && nav) {
    window.addEventListener("scroll", () => {
        const contentTop = content.getBoundingClientRect().top;

        if (contentTop <= 0) {
            nav.classList.add("scrolled");
        } else {
            nav.classList.remove("scrolled");
        }
    });
}

const navLinks = [...document.querySelectorAll("#tab a[href^='#']")];
const navSections = navLinks
    .map(link => ({
        link,
        section: document.querySelector(link.getAttribute("href"))
    }))
    .filter(item => item.section);

function updateActiveNavLink() {
    if (!navSections.length) {
        return;
    }

    const pageBottom = document.documentElement.scrollHeight - 4;
    const viewportBottom = window.scrollY + window.innerHeight;
    const isAtPageEnd = viewportBottom >= pageBottom;
    const scrollTarget = window.scrollY + window.innerHeight * 0.35;
    let activeItem = null;

    if (isAtPageEnd) {
        activeItem = navSections[navSections.length - 1];
    }

    navSections.forEach(item => {
        const sectionTop = item.section.getBoundingClientRect().top + window.scrollY;

        if (!isAtPageEnd && sectionTop <= scrollTarget) {
            activeItem = item;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", Boolean(activeItem) && link === activeItem.link);
    });
}

if (navSections.length) {
    updateActiveNavLink();
    window.addEventListener("scroll", updateActiveNavLink);
    window.addEventListener("resize", updateActiveNavLink);
}

if (document.querySelector(".commission-section, .personal-section")) {
    initCommissionGallery();
}

function initCommissionGallery() {
    if (document.querySelector(".art-modal")) {
        return;
    }

    const modal = document.createElement("div");
    modal.className = "art-modal";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
        <button class="art-modal__close" type="button" aria-label="Close image viewer">
            <img src="assets/ex.png" alt="">
        </button>
        <div class="art-modal__content" role="dialog" aria-modal="true" aria-label="Artwork viewer">
            <button class="art-modal__nav art-modal__prev" type="button" aria-label="Previous page">
                <img src="assets/arrow1.png" alt="">
            </button>
            <div class="art-modal__image-wrap">
                <img class="art-modal__image" src="" alt="">
            </div>
            <button class="art-modal__nav art-modal__next" type="button" aria-label="Next page">
                <img src="assets/arrow2.png" alt="">
            </button>
        </div>
        <p class="art-modal__counter" aria-live="polite"></p>
    `;
    document.body.appendChild(modal);

    const modalImage = modal.querySelector(".art-modal__image");
    const prevButton = modal.querySelector(".art-modal__prev");
    const nextButton = modal.querySelector(".art-modal__next");
    const closeButton = modal.querySelector(".art-modal__close");
    const counter = modal.querySelector(".art-modal__counter");
    let activeImages = [];
    let activeIndex = 0;

    function bounceButton(button) {
        button.classList.remove("is-bouncing");
        void button.offsetWidth;
        button.classList.add("is-bouncing");
    }

    function showImage(index) {
        activeIndex = (index + activeImages.length) % activeImages.length;
        const image = activeImages[activeIndex];

        modalImage.src = image.src;
        modalImage.alt = image.alt;
        prevButton.hidden = activeImages.length <= 1;
        nextButton.hidden = activeImages.length <= 1;
        counter.textContent = activeImages.length > 1
            ? `${activeIndex + 1} / ${activeImages.length}`
            : "";
    }

    function openModal(images, startIndex = 0) {
        if (!images.length) {
            return;
        }

        activeImages = images;
        showImage(startIndex);
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        closeButton.focus();
    }

    function closeModal() {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        modalImage.src = "";
    }

    document.addEventListener("click", event => {
        const galleryButton = event.target.closest("[data-gallery='diaga']");
        const imageButton = event.target.closest("[data-image]");

        if (galleryButton) {
            const gallerySection = galleryButton.closest(".commission-section") || document;
            const storyImages = [...gallerySection.querySelectorAll(".diagaStory img")]
                .map(image => ({
                    alt: image.alt,
                    src: image.getAttribute("src")
                }));

            openModal(storyImages);
            return;
        }

        if (imageButton) {
            openModal([{
                alt: imageButton.dataset.alt,
                src: imageButton.dataset.image
            }]);
        }
    });

    prevButton.addEventListener("click", event => {
        event.stopPropagation();
        bounceButton(prevButton);
        showImage(activeIndex - 1);
    });

    nextButton.addEventListener("click", event => {
        event.stopPropagation();
        bounceButton(nextButton);
        showImage(activeIndex + 1);
    });

    closeButton.addEventListener("click", () => {
        bounceButton(closeButton);
        window.setTimeout(closeModal, 180);
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (!modal.classList.contains("is-open")) {
            return;
        }

        if (event.key === "Escape") {
            closeModal();
        } else if (event.key === "ArrowLeft" && activeImages.length > 1) {
            showImage(activeIndex - 1);
        } else if (event.key === "ArrowRight" && activeImages.length > 1) {
            showImage(activeIndex + 1);
        }
    });
}
