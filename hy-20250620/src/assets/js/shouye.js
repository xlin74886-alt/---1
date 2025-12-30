document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('historyModal');
    const modalClose = document.getElementById('modalClose');
    const chart = document.getElementById('historyChart');
    const modalTitle = document.getElementById('modalTitle');
    
    // 检查必要的DOM元素是否存在
    if (!modal || !modalClose || !chart || !modalTitle) {
      console.warn('Modal elements not found, skipping modal initialization');
      return;
    }
  
    // 监听所有详情按钮
    document.querySelectorAll('.todo-btn').forEach((btn, idx) => {
      btn.addEventListener('click', function() {
        // 设置标题和折线图（这里只做海面风速示例）
        let title = '';
        let data = [];
        let unit = '';
        if(idx === 0) {
          title = '海面风速 - 今日历史';
          data = [6, 7, 8, 10, 12, 13, 12, 11, 10, 9, 8, 7, 8, 10, 12, 13, 12, 11, 10, 9, 8, 7, 6, 5];
          unit = 'm/s';
        } else if(idx === 1) {
          title = '海浪高度 - 今日历史';
          data = [1.2, 1.3, 1.5, 1.7, 2.0, 2.1, 2.0, 1.8, 1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.3, 1.5, 1.7, 2.0, 2.1, 2.0, 1.8, 1.7, 1.6, 1.5];
          unit = 'm';
        } else if(idx === 2) {
          title = '气温 - 今日历史';
          data = [22, 22.5, 23, 23.5, 24, 24.5, 25, 25.5, 26, 26.5, 27, 27.5, 28, 28.5, 29, 29.5, 30, 29.5, 29, 28.5, 28, 27.5, 27, 26.5];
          unit = '℃';
        } else if(idx === 3) {
          title = '能见度 - 今日历史';
          data = [8, 8.2, 8.4, 8.6, 8.8, 9, 9.2, 9.4, 9.6, 9.8, 10, 10, 9.8, 9.6, 9.4, 9.2, 9, 8.8, 8.6, 8.4, 8.2, 8, 7.8, 7.6];
          unit = 'km';
        }
        modalTitle.textContent = title;
        drawLineChart(chart, data, unit);
        modal.classList.add('active');
      });
    });
  
    modalClose.addEventListener('click', function() {
      modal.classList.remove('active');
    });
  
    // 点击遮罩关闭
    modal.addEventListener('click', function(e) {
      if(e.target === modal) modal.classList.remove('active');
    });
  
    // 简单SVG折线图
    function drawLineChart(svg, data, unit) {
      svg.innerHTML = '';
      const w = 400, h = 180, pad = 32;
      const max = Math.max(...data);
      const min = Math.min(...data);
      const N = data.length;
      // 画坐标轴
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      // 画折线
      let points = data.map((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        return `${x},${y}`;
      }).join(' ');
      svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2.5" />`;
      // 画点
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/(N-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#4e8cff" />`;
      });
      // Y轴刻度
      for(let i=0;i<=4;i++){
        let val = (max-(max-min)*i/4).toFixed(1);
        let y = pad + i*(h-2*pad)/4;
        svg.innerHTML += `<text x="${pad-8}" y="${y+4}" font-size="12" fill="#8a98b3" text-anchor="end">${val}${unit}</text>`;
      }
      // X轴刻度
      for(let i=0;i<N;i+=4){
        let x = pad + i*(w-2*pad)/(N-1);
        svg.innerHTML += `<text x="${x}" y="${h-pad+16}" font-size="12" fill="#8a98b3" text-anchor="middle">${i}时</text>`;
      }
    }
  
    // 工作中心看板图表切换
    const kanbanTabs = document.querySelectorAll('.kanban-tabs .kanban-tab');
    const kanbanChart = document.getElementById('kanbanChart');
    let kanbanType = 0;
    function drawKanbanChart(type) {
      if(type === 0) {
        // 日发电 折线图
        const data = [120, 130, 140, 180, 220, 260, 300, 350, 400, 420, 410, 390, 370, 360, 380, 400, 420, 410, 390, 370, 340, 300, 200, 150];
        drawLineChartKanban(kanbanChart, data, 'kWh', 24);
      } else if(type === 1) {
        // 月发电 折线图
        const data = Array.from({length: 30}, (_,i) => 300 + Math.round(Math.random()*200));
        drawLineChartKanban(kanbanChart, data, 'kWh', 30);
      } else if(type === 2) {
        // 风机发电量 柱状图
        const names = ['F01','F02','F03','F04','F05','F06','F07','F08','F09','F10'];
        const data = [320, 410, 390, 420, 380, 400, 410, 390, 370, 360];
        drawBarChartKanban(kanbanChart, data, names, 'kWh');
      } else if(type === 3) {
        // 风机健康 柱状图
        const names = ['F01','F02','F03','F04','F05','F06','F07','F08','F09','F10'];
        const data = [98, 97, 99, 96, 95, 98, 97, 99, 96, 95];
        drawBarChartKanban(kanbanChart, data, names, '%');
      } else if(type === 4) {
        // 风机运行时间 柱状图
        const names = ['F01','F02','F03','F04','F05','F06','F07','F08','F09','F10'];
        const data = [22, 21, 23, 20, 19, 22, 21, 23, 20, 19];
        drawBarChartKanban(kanbanChart, data, names, 'h');
      }
    }
    kanbanTabs.forEach((tab, idx) => {
      tab.addEventListener('click', function() {
        kanbanTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        drawKanbanChart(idx);
      });
    });
    // 默认显示日发电
    drawKanbanChart(0);
  
    // kanban-panel折线图
    function drawLineChartKanban(svg, data, unit, N) {
      svg.innerHTML = '';
      const w = 600, h = 220, pad = 40;
      const max = Math.max(...data);
      const min = Math.min(...data);
      const len = data.length;
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      let points = data.map((v,i) => {
        let x = pad + i*(w-2*pad)/(len-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        return `${x},${y}`;
      }).join(' ');
      svg.innerHTML += `<polyline points="${points}" fill="none" stroke="#4e8cff" stroke-width="2.5" />`;
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/(len-1);
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        svg.innerHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#4e8cff" />`;
      });
      for(let i=0;i<=4;i++){
        let val = (max-(max-min)*i/4).toFixed(1);
        let y = pad + i*(h-2*pad)/4;
        svg.innerHTML += `<text x="${pad-10}" y="${y+4}" font-size="13" fill="#8a98b3" text-anchor="end">${val}${unit}</text>`;
      }
      for(let i=0;i<len;i+=Math.ceil(len/6)){
        let x = pad + i*(w-2*pad)/(len-1);
        let label = N===30 ? `${i+1}日` : `${i}时`;
        svg.innerHTML += `<text x="${x}" y="${h-pad+20}" font-size="13" fill="#8a98b3" text-anchor="middle">${label}</text>`;
      }
    }
    // kanban-panel柱状图
    function drawBarChartKanban(svg, data, names, unit) {
      svg.innerHTML = '';
      const w = 600, h = 220, pad = 40;
      const max = Math.max(...data);
      const min = 0;
      const N = data.length;
      const barW = (w-2*pad)/N*0.6;
      svg.innerHTML += `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      svg.innerHTML += `<line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h-pad}" stroke="#b0b8c8" stroke-width="1.5" />`;
      data.forEach((v,i) => {
        let x = pad + i*(w-2*pad)/N + (w-2*pad)/N*0.2;
        let y = h-pad - (v-min)/(max-min+0.01)*(h-2*pad);
        let hBar = (v-min)/(max-min+0.01)*(h-2*pad);
        svg.innerHTML += `<rect x="${x}" y="${y}" width="${barW}" height="${hBar}" fill="#4e8cff" rx="3" />`;
        svg.innerHTML += `<text x="${x+barW/2}" y="${y-8}" font-size="13" fill="#4e8cff" text-anchor="middle">${v}${unit}</text>`;
      });
      for(let i=0;i<=4;i++){
        let val = (max-(max-min)*i/4).toFixed(1);
        let y = pad + i*(h-2*pad)/4;
        svg.innerHTML += `<text x="${pad-10}" y="${y+4}" font-size="13" fill="#8a98b3" text-anchor="end">${val}${unit}</text>`;
      }
      names.forEach((name,i) => {
        let x = pad + i*(w-2*pad)/N + (w-2*pad)/N*0.2 + barW/2;
        svg.innerHTML += `<text x="${x}" y="${h-pad+20}" font-size="13" fill="#8a98b3" text-anchor="middle">${name}</text>`;
      });
    }
  
    // 顶部菜单切换
    const appContainer = document.querySelector('.app-container');
    const menuItems = document.querySelectorAll('.main-menu .menu-item');
    const contentLeft = document.querySelector('.content-left');
    let infoDiv = null;
  
    // 将three.js的infoDiv插入到.main-content-wrapper左侧
    // 这里的 infoDiv 插入到了 main-content-wrapper 的第一个子节点（mainWrapper.firstChild），
    // 但如果 main-content-wrapper 的 flex 布局方向是 row（默认），第一个子节点会在最左侧；
    // 如果是 row-reverse，则第一个子节点会在最右侧。
    // 检查 .workbench-mode 下 main-content-wrapper 的 flex-direction 是否 row-reverse，导致 infoDiv 在最右侧。
    // 解决方法：强制 main-content-wrapper 的 flex-direction 为 row，确保 infoDiv 在最左侧。
  
    menuItems.forEach((item, idx) => {
      item.addEventListener('click', function(e) {
        e.preventDefault();
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        if(idx === 1) {
          appContainer.classList.add('workbench-mode');
          insertThreeJsToSidebarLeft();
        } else {
          appContainer.classList.remove('workbench-mode');
          removeThreeJsSidebarLeft();
        }
      });
    });
  
    // 页面初始状态
  if(menuItems[1].classList.contains('active')) {
    insertThreeJsToSidebarLeft();
  } else {
    removeThreeJsSidebarLeft();
  }
});

// 将 three.js 的 Vue 组件渲染到侧边 infoDiv
function insertThreeJsToSidebarLeft() {
  console.log('insertThreeJsToSidebarLeft 函数被调用');
  const mainLayout = document.querySelector('.main-layout');
  console.log('查找 .main-layout:', !!mainLayout);
  if (!mainLayout) return;

  // 检查是否已经存在Three.js容器
  let infoDiv = document.getElementById('info');
  console.log('查找现有的 #info 容器:', !!infoDiv);
  
  if (infoDiv) {
    // 如果已存在，只需要显示并设置固定定位
    console.log('显示现有的 #info 容器');
    infoDiv.style.display = 'flex';
    infoDiv.style.position = 'fixed';
    infoDiv.style.top = '60px'; // 顶部导航栏下方
    infoDiv.style.left = '0';
    infoDiv.style.zIndex = '100';
    return;
  }

  // 创建 infoDiv 和 threejs-container（仅在首次创建时）
  console.log('创建新的 #info 容器和 #threejs-container');
  infoDiv = document.createElement('div');
  infoDiv.id = 'info';
  // 设置固定定位样式
  infoDiv.style.position = 'fixed';
  infoDiv.style.top = '60px'; // 顶部导航栏高度
  infoDiv.style.left = '0';
  infoDiv.style.width = '1200px';
  infoDiv.style.height = 'calc(100vh - 60px)'; // 减去顶部导航栏高度
  infoDiv.style.background = '#222';
  infoDiv.style.borderRadius = '0 10px 10px 0'; // 只在右侧圆角
  infoDiv.style.overflow = 'hidden';
  infoDiv.style.display = 'flex';
  infoDiv.style.alignItems = 'flex-start';
  infoDiv.style.justifyContent = 'flex-start';
  infoDiv.style.flexShrink = '0';
  infoDiv.style.zIndex = '100'; // 确保在其他元素之上

  const threeContainer = document.createElement('div');
  threeContainer.id = 'threejs-container';
  threeContainer.style.width = '100%';
  threeContainer.style.height = '100%';
  infoDiv.appendChild(threeContainer);

  // 直接添加到body，使用固定定位
  document.body.appendChild(infoDiv);

  // 调整主布局，为Three.js容器预留空间
  if (mainLayout) {
    mainLayout.style.marginLeft = '1200px';
    mainLayout.style.transition = 'margin-left 0.3s ease';
  }

  // 通知Vue应用需要在这个容器中渲染ThreeJsScene组件
  console.log('发送 mountThreeJsScene 事件');
  const event = new CustomEvent('mountThreeJsScene', {
    detail: { containerId: 'threejs-container' }
  });
  window.dispatchEvent(event);
  console.log('mountThreeJsScene 事件已发送');
}

function removeThreeJsSidebarLeft() {
  // 隐藏Three.js容器
  const infoDiv = document.getElementById('info');
  if (infoDiv) {
    infoDiv.style.display = 'none';
  }
  
  // 恢复主布局的margin
  const mainLayout = document.querySelector('.main-layout');
  if (mainLayout) {
    mainLayout.style.marginLeft = '0';
    mainLayout.style.transition = 'margin-left 0.3s ease';
  }
}

// 导出函数供其他模块使用
export { insertThreeJsToSidebarLeft, removeThreeJsSidebarLeft };
  