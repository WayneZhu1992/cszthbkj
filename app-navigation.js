(() => {
  const roles = {
    operator: {
      label:'数据专区运营中心',
      heading:'数据专区运营中心',
      items:[
        {label:'用户管理'}, {label:'数据管理'}, {label:'订单管理'}, {label:'场景专区'},
        {label:'数据服务商管理'},
        {label:'审批管理',children:[
          {label:'用户角色审批'}, {label:'数据资源审批'},
          {label:'数据产品审批',href:'../approval/index.html',page:'approval'},
          {label:'数据需求审批'}, {label:'数据案例审批'}
        ]},
        {label:'运行监测'}, {label:'运营配置管理'}, {label:'全域目录'}
      ]
    },
    supplier: {
      label:'供数方',
      heading:'供方应用中心',
      items:[
        {label:'我的数据资源',icon:'globe',children:[{label:'资源列表'}]},
        {label:'我响应的需求',icon:'notes'},
        {label:'我的产品',icon:'grid',children:[{label:'我发布的产品'}]},
        {label:'我的订单',icon:'ticket',children:[
          {label:'未完成订单'}, {label:'已完成订单'}, {label:'订单交付记录'}, {label:'计费清算'}
        ]},
        {label:'数字合约管理',icon:'ticket'},
        {label:'数据使用授权',icon:'ticket',children:[{label:'授权记录'}]}
      ]
    },
    buyer: {
      label:'用数方',
      heading:'需方应用中心',
      items:[
        {label:'我的需求',icon:'notes'}, {label:'我的产品',icon:'grid'},
        {label:'我的订单',icon:'ticket'}, {label:'数字合约管理',icon:'ticket'}
      ]
    }
  };
  const commonItems = [
    {label:'连接器管理'}, {label:'数据管理'}, {label:'应用服务管理'},
    {label:'数据加工',children:[{label:'数据加工工具',href:'../index.html'}]},
    {label:'用户中心',children:[{label:'个人信息'}]}, {label:'消息中心'}
  ];
  const navigation = document.querySelector('[data-app-navigation]');
  const selector = document.querySelector('.role-select');
  const summary = selector.querySelector('summary');
  const menu = selector.querySelector('.role-menu');
  const page = navigation.dataset.appNavigation;
  const homeUrl = role => `../app-center/index.html?role=${role}`;
  const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#${name}"/></svg>`;
  const requestedRole = new URLSearchParams(location.search).get('role');
  let role = page === 'approval' ? 'operator' : (Object.hasOwn(roles,requestedRole) ? requestedRole : 'supplier');

  function renderItem(item, className = 'nav-row') {
    const content = (item.icon ? icon(item.icon) : '') + item.label;
    if (item.children) {
      const open = item.children.some(child => child.page === page);
      return `<details${open ? ' open' : ''}><summary class="${className}">${content}${icon('chevron','chevron')}</summary>` +
        item.children.map(child => renderItem(child,'nav-row nav-child')).join('') + '</details>';
    }
    if (item.href) {
      const current = item.page === page ? ' aria-current="page"' : '';
      return `<a class="${className}" href="${item.href}"${current}>${content}</a>`;
    }
    return `<div class="${className}">${content}</div>`;
  }

  function renderNavigation() {
    const {label,heading,items} = roles[role];
    document.querySelector('.platform-switch').href = `../management/index.html?role=${role}`;
    summary.querySelector('[data-current-role]').textContent = label;
    menu.querySelectorAll('[data-role]').forEach(link => {
      if (link.dataset.role === role) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    navigation.innerHTML = renderItem({label:'首页',icon:'home',href:homeUrl(role),page:'home'}) +
      `<section class="nav-section"><h2 class="nav-heading">${heading}</h2>${items.map(item => renderItem(item)).join('')}</section>` +
      `<section class="nav-section nav-end"><h2 class="nav-heading">通用功能中心</h2>${commonItems.map(item => renderItem(item)).join('')}</section>`;
    navigation.scrollTop = 0;
    if (page === 'home') document.documentElement.dataset.appRole = role;
  }

  menu.innerHTML = Object.entries(roles).map(([key,{label}]) =>
    `<a href="${homeUrl(key)}" data-role="${key}">${label}</a>`).join('');
  menu.addEventListener('click',event => {
    const link = event.target.closest('[data-role]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const nextRole = link.dataset.role;
    if (nextRole === role) {
      event.preventDefault();
    } else if (page === 'home' && location.protocol !== 'file:') {
      event.preventDefault();
      role = nextRole;
      const url = new URL(location.href);
      url.searchParams.set('role',role);
      history.replaceState(null,'',url);
      renderNavigation();
      window.scrollTo(0,0);
    }
    selector.open = false;
    summary.focus();
  });
  document.addEventListener('click',event => {
    if (!selector.contains(event.target)) selector.open = false;
  });
  selector.addEventListener('keydown',event => {
    if (event.key === 'Escape' && selector.open) {
      selector.open = false;
      summary.focus();
    }
  });

  const mobileMenu = window.matchMedia('(max-width:620px)');
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = navigation.closest('.sidebar');
  const layout = sidebar.closest('.layout');
  function updateSidebarToggle() {
    const expanded = mobileMenu.matches
      ? sidebar.classList.contains('mobile-expanded')
      : !layout.classList.contains('is-collapsed');
    sidebarToggle.setAttribute('aria-expanded',String(expanded));
    sidebarToggle.setAttribute('aria-label',expanded ? '折叠菜单' : '展开菜单');
  }
  sidebarToggle.addEventListener('click',() => {
    if (mobileMenu.matches) sidebar.classList.toggle('mobile-expanded');
    else layout.classList.toggle('is-collapsed');
    updateSidebarToggle();
  });
  mobileMenu.addEventListener('change',updateSidebarToggle);
  updateSidebarToggle();
  renderNavigation();
})();
