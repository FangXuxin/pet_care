/**
 * 萌爪宠物洗护馆 - 前端交互脚本
 * 包含：导航汉堡菜单、表单提交、滚动动画、导航阴影
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 汉堡菜单切换
  // ==========================================
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const links = navLinks.querySelectorAll('a');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // 点击导航链接后关闭菜单
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });

  // ==========================================
  // 预约表单提交
  // 提示：接入后端时，将下方模拟提交替换为 fetch/axios 请求
  // ==========================================
  const bookingForm = document.getElementById('bookingForm');

  bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();

    // 收集表单数据（接入后端时可直接使用）
    const formData = {
      name: this.querySelector('input[type="text"]').value,
      phone: this.querySelector('input[type="tel"]').value,
      petType: this.querySelectorAll('select')[0].value,
      service: this.querySelectorAll('select')[1].value,
      date: this.querySelector('input[type="date"]').value,
      note: this.querySelectorAll('input[type="text"]')[1].value,
    };

    // TODO: 替换为真实 API 调用
    // fetch('/api/booking', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData)
    // }).then(res => res.json()).then(data => { ... });

    console.log('预约数据：', formData);

    // 提交反馈
    const btn = this.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = '✅ 预约已提交！';
    btn.style.background = '#4caf50';

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      this.reset();
    }, 3000);
  });

  // ==========================================
  // 滚动渐入动画 (IntersectionObserver)
  // ==========================================
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.service-card, .price-card, .about-content').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease-out';
    observer.observe(el);
  });

  // ==========================================
  // 导航栏滚动阴影
  // ==========================================
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    nav.style.boxShadow = window.scrollY > 10
      ? '0 2px 20px rgba(0,0,0,0.1)'
      : '0 2px 20px rgba(0,0,0,0.06)';
  });

});
