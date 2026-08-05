/*
#20160912 版本号20160912的LongmanDictionaryOfContemporaryEnglish6thEnEn（52749词）中附带无说明的css和js文件
#20221208 redesign / by aBenL @Zhihu @freemdict @pdawiki https://www.zhihu.com/people/wen-wu-5-22
#20240818 update   / 针对 aBenL版本（大概率放弃了）进行初步修改
#20260227 update   / 针对 cdmaer@freemdict 的朗文6双解4.0的原配js文件修改1

说明：
	一、关于本文件作用。MDX软件通过用户输入的单词寻找已经加载并解压为HTML的mdx文件里对应单词，并读取单词后一行的HTML脚本，即所有mdx软件本质是一个HTML浏览器，其中包含读到本JS文件以及另一个CSS文件。
	
	二、读取本js文件的顺序区别。各类L6的mdx解压的HTML中，脚本【<script type="text/javascript" src="XXXX.js"></script>】，在原版L6EE以及最新的EC4.0版本是在尾部，国内修改的因为采用python或其他HTML工具处理过后变成在头部且作者而没有改回来，导致本人abenl修改的js出现bug。区别如下
		1. 如<script>放置于html代码的 →尾部， 软件将先处理并预显示词汇释义的HTML代码，再加载本js代码后，通过执行js可直接/二次修改HTML显示样式。因此，非点击触发类的脚本，可采用非function方式直接编写处理HTML的js代码，即每查一个单词只执行一次，效率较高。
		2. 如<script>放置于html代码的 ←头部， 因js先加载，却已经不能处理后读才读取的HTML代码，因此，需要将处理HTML的js代码放在点击等动作的function里，并通过用户点击进行触发执行。即需将以下abenl新增的判断ws的脚本代码放在showAtLink函数内，此方式每点击一个包含showAtLink函数的对象就执行一次，将浪费CPU。
	原则上，原版L6EE的mdx文件里的<script>在尾部最好，但为使兼容各种mdx，保险起见，本js将本人新增脚本的放在showAtLink中。
	
	三、以下脚本基本说明。
		1.以下代码通过HTML DOM方式访问HTML文档的所有元素。
		2.Document Object Model/文档对象模型 - 当网页被加载时，浏览器会创建页面的文档对象模型。
		3.模型被构造为对象的树，Element对象代表HTML元素，如P、DIV、A、TABLE 或任何其他。
		4.通过可编程的对象模型，js获创建动态的HTML，即改变页面中的所有HTML元素/属性/CSS ，对所有事件做出反应（触发函数）
		5.通过id/标签名/类名找到HTML元素（getElementById/getElementsByTagName/getElementsByClassName）
	四、原版L6EE的js文件使用var定义，使用PyCharm打开时，建议改为let。var是ES5及更早版本的变量声明方式，存在设计缺陷；let是ES6新增的声明方式，修复了var的问题，是现在开发的首选。两者的核心差异集中在作用域、变量提升、重复声明、块级绑定这4个方面。
*/

//以下是js的对象初始化器创建对象（通过字面值创建对象，与 C++ 术语相一致）
//以下是原版L6EE的唯一的一个对象，里面包含3个function方法：toggle、showAtLink、toggleImg

// ======================
// 【模块一：交互动作板块 - 用户点击触发的事件逻辑】
// 供页面onclick="xxx.toggle(this)"调用，仅处理交互，不主动修改静态DOM
// ======================
var d8018d6852bc49e3b3e655364cf1439c = {
  /**
   * 切换可展开/折叠元素的显示状态
   * @param {HTMLElement} expandable - 触发折叠/展开的目标元素
   */
  toggle: function (expandable) {
    // 获取触发元素的父容器（折叠面板外层）
    var expParent = expandable.parentNode;
    // 在父容器内部查找图片元素
    var img = expParent.querySelector("img");

    // 如果找到图片，阻止点击图片冒泡触发折叠
    if (img !== null) {
      // 现代浏览器标准事件监听
      if (img.addEventListener) {
        img.addEventListener("click", function (event) {
          event.stopPropagation(); // 阻止事件向上冒泡
        });
      } else {
        // IE低版本浏览器兼容
        img.attachEvent("onclick", function (event) {
          event.cancelBubble = true;
        });
      }
    }

    // 在父容器查找class为content的内容区域
    var target = expParent.querySelector(".content");
    // 找到内容区域，阻止点击内容区域时触发折叠
    if (target !== null) {
      if (target.addEventListener) {
        target.addEventListener("click", function (event) {
          event.stopPropagation();
        });
      } else {
        target.attachEvent("onclick", function (event) {
          event.cancelBubble = true;
        });
      }
    }

    // 查找折叠箭头元素
    var arrow = expParent.querySelector("span.arrow");
    // 箭头与内容区域同时存在时切换显示状态与箭头符号
    if (arrow !== null && target) {
      if (target.style.display == "block") {
        target.style.display = "none"; // 隐藏内容
        arrow.innerHTML = "\u25BA"; // 箭头改为向右 ▶
      } else {
        target.style.display = "block"; // 展开内容
        arrow.innerHTML = "\u25BC"; // 箭头改为向下 ▼
      }
    }
  },

  /**
   * 通过链接切换相邻元素的显示状态
   * @param {HTMLElement} ele - 触发切换的链接元素
   */
  showAtLink: function (ele) {
    // 获取当前元素的下一个同级节点
    const nextNode = ele.nextSibling;
    // 不存在下一个节点直接终止
    if (!nextNode) return;
    // 判断显示状态，切换显示/隐藏
    if (nextNode.style.display == "block") {
      nextNode.style.display = "none";
    } else {
      nextNode.style.display = "block";
    }
  },

  /**
   * 切换图片最大高度限制
   * @param {HTMLElement} ele - 目标图片元素
   */
  toggleImg: function (ele) {
    // 当前无高度限制 → 设置最大高度4em
    if (ele.style.maxHeight == "none") {
      ele.style.maxHeight = "4em";
    } else {
      // 当前有限制 → 取消高度限制完整展示图片
      ele.style.maxHeight = "none";
    }
  },
};

// ======================
// 【模块二：DOM改造工具库 - 修改网页内容、样式、节点结构】
// 优化重点：全局仅遍历一次所有文本节点，一次性处理所有文本清洗规则，大幅提升性能
// 约束：.nodeword、.colloinexa 及其内部文本【不做任何空格、斜杠处理】
// ======================
const DOMModifier = {
  /**
   * 通用遍历工具：批量查找匹配元素，执行自定义回调
   * @param {string} selector CSS选择器
   * @param {Function} callback 回调函数，入参为每个匹配DOM元素
   */
  // 新增缓存常量放最顶部
  cachedButtonsList: Array.from(document.querySelectorAll("span.buttons")),
  // 预缓存所有 .entryhead 直接子元素集合，全局仅查询一次
  cachedEntryHeadDirectChildren: Array.from(
    document.querySelectorAll(".entry .entryhead > *"),
  ),
  each(selector, callback) {
    // 根据选择器获取所有匹配元素集合
    const list = document.querySelectorAll(selector);
    // 转为数组遍历，逐个执行回调
    Array.from(list).forEach((el) => callback(el));
  },

  /**
   * 【核心优化：全局单次遍历所有文本节点，统一处理文本规则】
   * 规则清单：
   * 1. 父级包含 nodeword/colloinexa/defbold 的文本节点 → 直接跳过example/exas/def，不处理
   * 2. 文本首尾去除空白
   * 3. 修剪后首字符为 / 且文本长度>1 → 删除开头斜杠；单独一个 / 保留
   * 4. 文本中间所有 / 替换为 " / "（斜杠前后增加空格）
   */
  processAllTextOnce() {
    // 递归收集页面全部文本节点，全局只遍历一次DOM树
    function collectTextNodes(root) {
      let nodes = [];
      if (root.nodeType === Node.TEXT_NODE) {
        nodes.push(root);
      } else {
        root.childNodes.forEach((child) => {
          nodes = nodes.concat(collectTextNodes(child));
        });
      }
      return nodes;
    }
    // 获取页面所有文本节点
    const allTextNodes = collectTextNodes(document.body);

    allTextNodes.forEach((textNode) => {
      // 获取当前文本节点所属父元素
      let parentEl = textNode.parentElement;
      // 向上查找，判断是否属于禁止处理的标签内部
      let skipProcess = false;
      while (parentEl) {
        if (
          //直接跳过example/exas/def/，不处理
          parentEl.classList.contains("example") ||
          parentEl.classList.contains("exas") ||
          parentEl.classList.contains("def") ||
          parentEl.classList.contains("grambox")
        ) {
          skipProcess = true;
          break;
        }
        parentEl = parentEl.parentElement;
      }
      // 属于豁免标签，直接跳过
      if (skipProcess) return;

      // 读取原始文本
      const rawText = textNode.textContent;
      // 去除首尾空白
      let trimText = rawText.trim();
      // 空白文本不改动
      if (trimText.length === 0) return;

      // 首字符是/且文本长度大于1，删除开头斜杠
      if (trimText.startsWith("/") && trimText.length > 1) {
        trimText = trimText.slice(1);
      }
      // 全局替换中间斜杠为 空格+/+空格
      trimText = trimText.replace(/\//g, " / ");

      // 原始文本和处理结果不一致，才更新节点内容
      if (rawText !== trimText) {
        textNode.textContent = trimText;
      }
    });
  },

  /**
   * 圆点等级符号转换为文字标签
   * 规则：●○○=9K | ●●○=6K | ●●●=3K
   */
  convertLevelDotToLabel() {
    // 定义黑点、空心圈字符
    const dotChar = String.fromCharCode(9679);
    const hollowChar = String.fromCharCode(9675);
    // 正则匹配开头空格 + 连续3个圈符号
    const dotReg = new RegExp(`^\\s*([${dotChar}${hollowChar}]{3})`);
    // 全局匹配所有圆点符号正则
    const allCircleReg = new RegExp(`[${dotChar}${hollowChar}]`, "g");

    // 从预缓存的.entryhead直接子元素中过滤 .level.tooltip
    this.cachedEntryHeadDirectChildren.forEach((node) => {
      if (!node.classList.contains("level")) return;
      // 获取元素完整文本
      const innerText = node.textContent;
      // 匹配前置圆点组合
      const dotMatch = innerText.match(dotReg);
      // 未匹配到格式直接跳过
      if (!dotMatch) return;
      // 提取三位圆点字符串
      const dotGroup = dotMatch[1];

      // 根据圆点组合匹配等级文字
      let labelTxt = "";
      if (dotGroup === `${dotChar}${hollowChar}${hollowChar}`) labelTxt = "9K";
      if (dotGroup === `${dotChar}${dotChar}${hollowChar}`) labelTxt = "6K";
      if (dotGroup === `${dotChar}${dotChar}${dotChar}`) labelTxt = "3K";
      // 无匹配等级直接跳过
      if (!labelTxt) return;

      // 创建等级标签span
      const circleTag = document.createElement("span");
      circleTag.className = "freqtag";
      circleTag.textContent = labelTxt;

      // 清除原文本内圆点与前置空格
      node.textContent = innerText
        .replace(dotMatch[0], "")
        .replace(allCircleReg, "");

      // 查找单词存放容器
      const targetWordSpan = node.parentElement.querySelector(
        ".hyphenation.frequent",
      );
      if (targetWordSpan) {
        // 找到单词容器，标签插入单词前方
        targetWordSpan.before(circleTag);
      } else {
        // 兜底：标签插入tooltip前方
        node.before(circleTag);
      }
    });
  },

  /**
   * 同entryhead内直接子级a元素后置处理：按原顺序移至本级兄弟.proncodes后方
   * 复用预缓存cachedEntryHeadDirectChildren集合，先按父entryhead分组隔离处理，避免跨词条DOM错乱
   * 逻辑：
   * 1. 每个.entryhead独立筛选自身直接子<a>；
   * 2. 若无本级.proncodes，则复制页面第一个.proncodes完整节点插入到.homnum后方；
   * 3. 按原生文档先后顺序将a标签依次插入当前词条头部.proncodes之后，不颠倒顺序
   */
  moveEntryHeadLinksAfterProncodes() {
    // 全局提前获取一份proncodes模板（页面第一个）
    const templateProncodes = document.querySelector(".entryhead > .proncodes");
    if (!templateProncodes) return;

    // 先按父entryhead分组
    const groupMap = new Map();
    this.cachedEntryHeadDirectChildren.forEach((el) => {
      const head = el.parentElement;
      if (!groupMap.has(head)) groupMap.set(head, []);
      groupMap.get(head).push(el);
    });

    // 逐个entryhead单独处理
    groupMap.forEach((childList, entryHead) => {
      let proncodesEl = entryHead.querySelector(":scope > .proncodes");
      // 当前词条无proncodes，复制模板插入到.homnum后面
      if (!proncodesEl) {
        const homnumEl = entryHead.querySelector(":scope > .homnum");
        if (!homnumEl) return;
        // 深度克隆完整节点及其子孙
        proncodesEl = templateProncodes.cloneNode(true);
        homnumEl.after(proncodesEl);
      }
      // 筛选当前entryhead直接子级a标签，保持从上到下原生顺序
      const aList = childList.filter((el) => el.tagName === "A");
      // 先取第一个a放proncodes后，后续每个a都追加在最后，保证顺序不变
      aList.forEach((aEl) => {
        proncodesEl.parentNode.insertBefore(aEl, proncodesEl.nextSibling);
        proncodesEl = aEl;
      });
    });
  },

  /**
   * 根据词条词性，匹配并更改chwd词性按钮样式，不存在则自动创建容器
   */
  matchPosChangeChwdStyle() {
    // 遍历所有词条头部元素
    this.each(".entryhead", (entryHead) => {
      // 获取词性span元素
      const posSpan = entryHead.querySelector(".pos");
      // 不存在词性节点直接跳过
      if (!posSpan) return;
      // 获取清理后的词性文本
      const posText = posSpan.textContent.trim();
      // 向上查找当前词条外层entry容器
      const entryWrap = entryHead.closest(".entry");

      let targetChwd = null;
      let prevEl = entryWrap.previousElementSibling;
      // 向前同级查找对应的chwd容器
      while (prevEl) {
        if (prevEl.classList.contains("chwd")) {
          targetChwd = prevEl;
          break;
        }
        prevEl = prevEl.previousElementSibling;
      }

      // 没有找到chwd容器，自动新建
      if (!targetChwd) {
        targetChwd = document.createElement("div");
        targetChwd.className = "chwd";
        // 创建内部a标签与i标签
        const newA = document.createElement("a");
        const newI = document.createElement("i");
        newI.textContent = posText;
        newA.appendChild(newI);
        targetChwd.appendChild(newA);
        // 将chwd插入词条容器前面
        entryWrap.before(targetChwd);
      }

      // 构建当前chwd内按钮文本与元素映射表
      const localMap = new Map();
      targetChwd.querySelectorAll(":scope > a").forEach((aTag) => {
        const iTag = aTag.querySelector("i");
        if (!iTag) return;
        const key = iTag.innerHTML.trim();
        localMap.set(key, aTag);
      });

      // 根据词性文本查找对应按钮，添加激活样式
      const matchA = localMap.get(posText);
      if (matchA) {
        matchA.classList.add("posactive");
      }
    });
  },

  /**
   * 移动WordSet节点，调整页面布局并清理多余按钮
   */
  moveWordSetFromButtonsDescendant() {
    // 复用预缓存节点，不再重复DOM查询
    this.cachedButtonsList.forEach((buttonsEl) => {
      // 在当前按钮容器内查找category模块
      const categoryEl = buttonsEl.querySelector(".category");
      if (!categoryEl) return;

      // 提取wordset头部节点
      const wsHeadNode = categoryEl.querySelector(".ws-head");
      if (!wsHeadNode) return;

      // 创建外层ws容器，放入ws-head
      const wsNode = document.createElement("span");
      wsNode.className = "ws";
      wsNode.appendChild(wsHeadNode);
      // 将整体移动到buttons容器前方
      buttonsEl.before(wsNode);

      // 获取层级关系，用于后续清理多余DOM
      const categoryDirectParent = categoryEl.parentElement;
      const categoryGrandParent = categoryDirectParent.parentElement;
      const popupBtn = categoryGrandParent.previousElementSibling;

      // 判断前置按钮文本，执行不同删除逻辑
      if (popupBtn && popupBtn.classList.contains("popup-button")) {
        if (popupBtn.textContent.trim().toLowerCase() === "word sets") {
          // 匹配word sets，删除按钮与跟随的at-link
          const atLinkEl = popupBtn.nextElementSibling;
          popupBtn.remove();
          if (
            atLinkEl &&
            atLinkEl.tagName === "DIV" &&
            atLinkEl.classList.contains("at-link")
          ) {
            atLinkEl.remove();
          }
        } else {
          // 文本不匹配，仅删除category直属父模块
          categoryDirectParent.remove();
        }
      } else {
        // 不存在前置按钮，直接删除category父级
        categoryDirectParent.remove();
      }
    });
  },

  /**
   * 处理 Word family 按钮：隐藏按钮，提取at-link内span.wf移入buttons容器最前方，丢弃原at-link外壳其余内容
   * 复用全局预缓存的 cachedButtonsList，避免重复querySelectorAll
   */
  handleWordFamilyPopup() {
    this.cachedButtonsList.forEach((buttonsEl) => {
      const popupBtns = buttonsEl.querySelectorAll(".popup-button");
      popupBtns.forEach((btn) => {
        if (btn.textContent.trim().toLowerCase() === "word family") {
          // 隐藏当前Word family按钮
          btn.style.display = "none";
          // 获取后一个同级at-link div
          const atLinkEl = btn.nextElementSibling;
          if (atLinkEl && atLinkEl.classList.contains("at-link")) {
            // 提取at-link下一级 span.wf
            const wfSpan = atLinkEl.querySelector("span.wf");
            if (wfSpan) {
              // 移动到buttons容器内部最前面
              buttonsEl.before(wfSpan);
            }
            // 移除原始at-link容器
            atLinkEl.remove();
          }
        }
      });
    });
  },

  /**
   * 移动端/PC端自动切换WordSet多列布局
   */
  setupWordSetColumnLayout() {
    // 通过UA判断是否移动端
    const isMobile = /iphone|android|ipad|mobile|harmonyos/.test(
      navigator.userAgent.toLowerCase(),
    );
    // 遍历所有wordset内容容器，设置列数
    this.each(".category .content", (el) => {
      el.style.columnCount = isMobile ? 1 : 6;
      el.style.columnGap = isMobile ? "" : "10px";
    });

    // 收集元素查找信息，用于调试提示条
    const contentElements = document.querySelectorAll(".category .content");
    const elInfo = contentElements.length
      ? `找到WordSet(.category .content)：${contentElements.length}个 | 列数：${isMobile ? 1 : 6}`
      : "未找到.category .content元素";

    // 创建调试提示DOM
    const tip = document.createElement("div");
    tip.style.background = "Tomato";
    tip.style.color = "white";
    tip.textContent = `代码已执行 | 设备：${isMobile ? "移动端" : "PC端"} | ${elInfo}`;

    // 将提示条插入页面
    const subRootDiv = document.querySelector("div.expDiv");
    if (subRootDiv) {
      subRootDiv.insertBefore(tip, subRootDiv.firstChild);
    } else {
      tip.textContent = "未找到class=expDiv的div | " + tip.textContent;
      document.body.appendChild(tip);
    }
  },

  /**
   * 处理 VERB TABLE 按钮：匹配后修改后方at-link内.header单元格colspan为3
   */
  handleVerbTablePopup() {
    this.cachedButtonsList.forEach((buttonsEl) => {
      const popupBtns = buttonsEl.querySelectorAll(".popup-button");
      popupBtns.forEach((btn) => {
        if (btn.textContent.trim().toUpperCase() === "VERB TABLE") {
          const atLinkEl = btn.nextElementSibling;
          if (
            atLinkEl &&
            atLinkEl.tagName === "DIV" &&
            atLinkEl.classList.contains("at-link")
          ) {
            const headerTds = atLinkEl.querySelectorAll("td.header");
            headerTds.forEach((td) => {
              td.setAttribute("colspan", "3");
            });
          }
        }
      });
    });
  },

  /**
   * 统一执行入口：按顺序运行全部DOM转换任务
   * processAllTextOnce 全局仅单次遍历DOM处理全部文本，性能最优
   */
  runAllTransform() {
    this.processAllTextOnce(); // 【优化核心】单次遍历处理所有文本清洗、斜杠规则
    this.convertLevelDotToLabel(); // 圆点等级标签转换
    this.moveEntryHeadLinksAfterProncodes(); // 将entry-head链接移动到proncode后方
    this.matchPosChangeChwdStyle(); // 词性按钮匹配激活
    this.moveWordSetFromButtonsDescendant(); // WordSet布局迁移
    //this.setupWordSetColumnLayout();  移动端/PC多列布局适配
    this.handleWordFamilyPopup(); // Word family按钮处理
    this.handleVerbTablePopup(); // VERB TABLE按钮处理
  },
};

// ======================
// 【执行入口】兼容JS放置在<head>头部 / </body>尾部两种引入场景
// ======================
// 判断文档加载状态
if (document.readyState === "loading") {
  // 页面DOM还未解析完成，监听DOM解析完毕事件再执行
  document.addEventListener("DOMContentLoaded", () => {
    DOMModifier.runAllTransform();
  });
} else {
  // DOM已全部加载完成，直接执行页面改造逻辑
  DOMModifier.runAllTransform();
}
