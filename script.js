(() => {
      const translations = {
        bn: {
          title: "মধুর গ্রাম | প্রকৃতির বিশুদ্ধ মধু",
          added: "কার্টে যোগ হয়েছে",
          details: "প্রতিটি বয়াম যত্নে সংগৃহীত ও প্যাক করা হয়। উৎস ও মৌসুমভেদে রং, ঘ্রাণ এবং স্বাদে প্রাকৃতিক পার্থক্য থাকতে পারে। বিস্তারিত জানতে আমাদের সাথে যোগাযোগ করুন।",
          empty: "আপনার কার্ট এখন খালি।",
          submitCollection: "আপনার সংগ্রহের প্রস্তাবটি পেয়েছি। বিস্তারিত জানাতে আমরা যোগাযোগ করব।",
          submitContact: "আপনার বার্তা পেয়েছি। শিগগিরই যোগাযোগ করব।",
          subscribe: "সাবস্ক্রিপশনের জন্য ধন্যবাদ!",
          checkout: "অর্ডার সম্পন্ন করতে ফোন বা ইমেইলে আমাদের সাথে যোগাযোগ করুন।",
          remove: "সরান",
          item: "বয়াম"
        },
        en: {
          title: "Madhur Gram | Pure Natural Honey",
          added: "Added to your cart",
          details: "Every jar is thoughtfully sourced and packed. Colour, aroma and flavour may naturally vary by origin and season. Contact us to learn more.",
          empty: "Your cart is empty for now.",
          submitCollection: "We received your collection offer. We’ll be in touch to discuss the details.",
          submitContact: "Thanks for your message. We’ll get back to you soon.",
          subscribe: "Thanks for subscribing!",
          checkout: "Contact us by phone or email to complete your order.",
          remove: "Remove",
          item: "jar"
        }
      };
      let language = "bn";
      let cart = [];
      const $ = (selector, root = document) => root.querySelector(selector);
      const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
      const toast = $("#toast");
      let toastTimer;

      function notify(message) {
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
      }

      function setLanguage(next) {
        language = next;
        document.documentElement.lang = next;
        document.body.classList.toggle("en", next === "en");
        document.title = translations[next].title;
        $$("[data-bn][data-en]").forEach((el) => {
          const value = el.dataset[next];
          if (value !== undefined) el.textContent = value;
        });
        $$("[data-placeholder-bn][data-placeholder-en]").forEach((el) => {
          el.placeholder = el.dataset[`placeholder${next === "bn" ? "Bn" : "En"}`];
        });
        $("#languageToggle").textContent = next === "bn" ? "English" : "বাংলা";
        $("#languageToggle").setAttribute("aria-label", next === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন");
        renderProductPrices();
        renderCart();
      }

      function money(amount) {
        return "৳" + new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 0 }).format(amount);
      }

      function productName(card) {
        const title = $("h3", card);
        return title.dataset[language];
      }

      function renderProductPrices() {
        $$(".product-card").forEach((card) => {
          const priceEl = $(".price", card);
          const scale = Number($(".weight-select", card).value) / 500;
          const price = Math.round(Number(priceEl.dataset.price) * scale);
          const originalPrice = Number(priceEl.dataset.originalPrice);
          priceEl.innerHTML = originalPrice
            ? `<del>${money(Math.round(originalPrice * scale))}</del> ${money(price)}`
            : money(price);
        });
      }

      function renderCart() {
        $("#cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        const items = $("#cartItems");
        if (!cart.length) {
          items.innerHTML = `<p style="color:var(--muted);padding:20px 0">${translations[language].empty}</p>`;
        } else {
          items.innerHTML = cart.map((item, index) => `
            <div class="cart-row">
              <div>${productName($(`[data-product="${item.productId}"]`))}<small>${item.weight}g · ${item.quantity} ${translations[language].item}</small></div>
              <div>${money(item.price * item.quantity)}<br><button type="button" data-remove="${index}" style="border:0;background:none;color:#9b4a32;padding:2px 0;font:inherit;font-size:.75rem">${translations[language].remove}</button></div>
            </div>`).join("");
        }
        $("#cartTotal").textContent = money(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
      }

      function openCart() {
        $("#cartPanel").classList.add("open");
        $("#cartPanel").setAttribute("aria-hidden", "false");
        $("#backdrop").classList.add("show");
      }
      function closeCart() {
        $("#cartButton").focus();
        $("#cartPanel").classList.remove("open");
        $("#cartPanel").setAttribute("aria-hidden", "true");
        $("#backdrop").classList.remove("show");
      }

      $("#languageToggle").addEventListener("click", () => setLanguage(language === "bn" ? "en" : "bn"));
      $("#menuToggle").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
      $$("#navLinks a").forEach((link) => link.addEventListener("click", () => $("#navLinks").classList.remove("open")));
      $("#cartButton").addEventListener("click", openCart);
      $("#cartClose").addEventListener("click", closeCart);
      $("#backdrop").addEventListener("click", closeCart);
      $("#checkoutButton").addEventListener("click", () => notify(translations[language].checkout));

      $$(".weight-select").forEach((select) => select.addEventListener("change", () => {
        renderProductPrices();
      }));

      $$(".add-cart").forEach((button) => button.addEventListener("click", () => {
        const card = button.closest(".product-card");
        const select = $(".weight-select", card);
        const weight = Number(select.value);
        const price = Math.round(Number($(".price", card).dataset.price) * weight / 500);
        const productId = card.dataset.product;
        const match = cart.find((item) => item.productId === productId && item.weight === weight);
        if (match) match.quantity += 1;
        else cart.push({ productId, weight, price, quantity: 1 });
        renderCart();
        notify(`${productName(card)} — ${translations[language].added}`);
      }));

      $$(".details-btn").forEach((button) => button.addEventListener("click", () => {
        const card = button.closest(".product-card");
        notify(`${productName(card)}: ${translations[language].details}`);
      }));

      $("#cartItems").addEventListener("click", (event) => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;
        cart.splice(Number(button.dataset.remove), 1);
        renderCart();
      });

      $$(".faq-question").forEach((button) => button.addEventListener("click", () => {
        button.parentElement.classList.toggle("open");
        button.setAttribute("aria-expanded", button.parentElement.classList.contains("open"));
      }));

      $("#collectionForm").addEventListener("submit", (event) => {
        event.preventDefault();
        if (!event.currentTarget.reportValidity()) return;
        event.currentTarget.reset();
        notify(translations[language].submitCollection);
      });
      $("#contactForm").addEventListener("submit", (event) => {
        event.preventDefault();
        if (!event.currentTarget.reportValidity()) return;
        event.currentTarget.reset();
        notify(translations[language].submitContact);
      });
      $("#newsletterForm").addEventListener("submit", (event) => {
        event.preventDefault();
        if (!event.currentTarget.reportValidity()) return;
        event.currentTarget.reset();
        notify(translations[language].subscribe);
      });
      $("#year").textContent = new Date().getFullYear();
      setLanguage("bn");
    })();
