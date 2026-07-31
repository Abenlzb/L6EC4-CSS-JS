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

// 定义一个包含多个交互功能的对象（命名为哈希值是为了避免变量名冲突）（以下备注是豆包自动生成）
var d8018d6852bc49e3b3e655364cf1439c = {
  //var L6_aBenL_js_func = { //计划优化一下对象名，原来的太长了
  /**
   * 切换可展开/折叠元素的显示状态
   * @param {HTMLElement} expandable - 触发折叠/展开的目标元素
   */
  toggle: function (expandable) {
    // 获取当前元素的父节点（折叠面板的容器）
    var expParent = expandable.parentNode;
    // 查找父节点下的img标签（防止点击图片时触发父元素的折叠事件）
    var img = expParent.querySelector("img");

    // 如果找到img标签
    if (img !== null) {
      // 现代浏览器事件监听（阻止事件冒泡）
      if (img.addEventListener) {
        img.addEventListener("click", function (event) {
          event.stopPropagation(); // 阻止点击图片时事件向上传递到父元素
        });
      }
      // 兼容IE8及以下浏览器
      else {
        img.attachEvent("onclick", function (event) {
          // 原代码错误：cancelBubble=true才是阻止冒泡，false会失效
          event.cancelBubble = true;
        });
      }
    }

    // 查找父节点下class为content的元素（折叠面板的内容区域）
    var target = expParent.querySelector(".content");
    // 如果找到content元素
    if (target !== null) {
      // 现代浏览器：阻止点击内容区域时触发父元素的折叠事件
      if (target.addEventListener) {
        target.addEventListener("click", function (event) {
          event.stopPropagation();
        });
      }
      // 兼容IE8及以下
      else {
        target.attachEvent("onclick", function (event) {
          event.cancelBubble = true; // 修正原代码的错误赋值
        });
      }
    }

    // 查找父节点下class为arrow的span标签（折叠/展开的箭头图标）
    var arrow = expParent.querySelector("span.arrow");
    // 如果找到箭头元素
    if (arrow !== null) {
      // 判断内容区域当前是否显示
      if (target.style.display == "block") {
        target.style.display = "none"; // 隐藏内容区域
        arrow.innerHTML = "\u25BA"; // 箭头改为向右（▶）
      } else {
        target.style.display = "block"; // 显示内容区域
        arrow.innerHTML = "\u25BC"; // 箭头改为向下（▼）
      }
    }
  },

  /**
   * 通过链接切换相邻元素的显示状态
   * @param {HTMLElement} ele - 触发切换的链接元素
   */
  showAtLink: function (ele) {
    // 判断当前元素的下一个兄弟节点是否显示
    if (ele.nextSibling.style.display == "block") {
      ele.nextSibling.style.display = "none"; // 隐藏下一个兄弟节点
    } else {
      ele.nextSibling.style.display = "block"; // 显示下一个兄弟节点
    }
  },

  /**
   * 切换图片的最大高度（限制/解除图片高度）
   * @param {HTMLElement} ele - 目标图片元素
   */
  toggleImg: function (ele) {
    // 判断图片当前是否解除了最大高度限制
    if (ele.style.maxHeight == "none") {
      ele.style.maxHeight = "4em"; // 限制图片最大高度为4em（缩小显示）
    } else {
      ele.style.maxHeight = "none"; // 解除最大高度限制（完整显示图片）
    }
  },
};

/*以下abenl#260309新增：对应在手机和PC的不同环境下，个别class（WordSet、）的attribute采用不同的css*/
// 监听DOM加载完成事件（核心：适配所有JS引用位置，即兼容原版的js引用在最后，或国内其他二次修改后在前面的情况）
document.addEventListener("DOMContentLoaded", function () {
  // 1. 设备判断
  const isMobile = /iphone|android|ipad|mobile|harmonyos/.test(
    navigator.userAgent.toLowerCase(),
  );

  // 2. 获取WordSet的元素信息
  const contentElements = document.querySelectorAll(".category .content");
  const elInfo = contentElements.length
    ? `找到WordSet(.category .content)：${contentElements.length}个 | 列数：${isMobile ? 1 : 6}`
    : "未找到.category .content元素";

  // 3. 列数调整
  contentElements.forEach((el) => {
    el.style.columnCount = isMobile ? 1 : 6;
    el.style.columnGap = isMobile ? "" : "10px";
  });

  // 4. 创建调试元素
  const tip = document.createElement("div");
  tip.style.background = "Tomato"; // 番茄红
  tip.style.color = "white"; // 白字
  tip.textContent = `代码已执行 | 设备：${isMobile ? "移动端" : "PC端"} | ${elInfo}`;

  // 5. 插入到expDiv第一个元素前
  const subRootDiv = document.querySelector("div.expDiv");
  if (subRootDiv) {
    subRootDiv.insertBefore(tip, subRootDiv.firstChild);
  } else {
    tip.textContent = "未找到class=expDiv的div | " + tip.textContent;
    document.body.appendChild(tip);
  }
});

/*以下abenl#260709新增：
  根据朗文交际9000词（朗文特色）的分级圆点组合，生成文字freq-level-tag标签的span元素，并插入到单词前方
  规则：●○○=9K | ●●○=6K | ●●●=3K
  黑点字符编码：9679 对应符号●；空心圈编码：9675 对应符号○
  匹配完成后清空节点内所有实心、空心圆点，隐藏圆点标记
   */
function convertLevelDotToLabel() {
  // 1. 获取页面所有等级提示元素
  const levelNodes = document.querySelectorAll(".level.tooltip");
  // 页面无匹配元素时直接终止函数
  if (levelNodes.length === 0) return;

  // 定义实心黑点●、空心圆圈○字符编码
  const dotChar = String.fromCharCode(9679);
  const hollowChar = String.fromCharCode(9675);
  // 正则匹配开头空格 + 3个连续圈组合（仅匹配三种有效组合）
  const dotReg = new RegExp(`^\\s*([${dotChar}${hollowChar}]{3})`);

  // 遍历每一个等级提示节点
  levelNodes.forEach((node) => {
    // 获取节点完整文本内容
    const innerText = node.textContent;
    // 执行匹配，提取前置空格+三位圆点组合片段
    const dotMatch = innerText.match(dotReg);
    // 未匹配到3位圆点组合则跳过当前节点
    if (!dotMatch) return;

    // 获取完整三位圆点字符串
    const dotGroup = dotMatch[1];
    let labelTxt = "";
    // 根据圆点组合匹配对应等级标识文字
    if (dotGroup === `${dotChar}${hollowChar}${hollowChar}`) labelTxt = "9K";
    if (dotGroup === `${dotChar}${dotChar}${hollowChar}`) labelTxt = "6K";
    if (dotGroup === `${dotChar}${dotChar}${dotChar}`) labelTxt = "3K";
    // 非规定三种组合，无对应等级标签，跳过
    if (!labelTxt) return;

    // 2. 创建圆形等级标签DOM元素，使用外部CSS类控制样式
    const circleTag = document.createElement("span");
    circleTag.className = "freq-level-tag"; // 绑定外部css样式类
    circleTag.textContent = labelTxt;

    // 3. 清除原tooltip内部的前置空格、所有实心黑点、空心圆圈，只保留说明文字
    const allCircleReg = new RegExp(`[${dotChar}${hollowChar}]`, "g");
    node.textContent = innerText
      .replace(dotMatch[0], "")
      .replace(allCircleReg, "");

    // 4. 查找同级存放单词的span容器
    const targetWordSpan = node.parentElement.querySelector(
      ".hyphenation.frequent",
    );
    if (targetWordSpan) {
      // 找到单词容器：将等级标签插入单词span最前面
      targetWordSpan.before(circleTag);
    } else {
      // 兜底兼容：未找到单词容器，标签插入原tooltip节点前方
      node.before(circleTag);
    }
  });
}

/**
 * 分组匹配逻辑：仅修改当前词条上方对应的chwd词性按钮，不影响其他词条
 * 每条entry单独查找自身配套chwd，本地缓存按钮映射，减少DOM重复查询
 * 匹配规则：文本首尾去空格精准对比，匹配成功添加激活样式类 pos-match-active
 * 新增逻辑：若未找到对应.chwd容器，则自动新建chwd容器、a标签、i标签填充当前pos文本
 */
function matchPosChangeChwdStyle() {
  const entryHeadList = document.querySelectorAll(".entryhead");

  entryHeadList.forEach((entryHead) => {
    const posSpan = entryHead.querySelector(".pos");
    if (!posSpan) return;
    const posText = posSpan.textContent.trim();

    // 向上查找当前词条专属的chwd容器
    const entryWrap = entryHead.closest(".entry");
    let targetChwd = null;
    let prevEl = entryWrap.previousElementSibling;
    while (prevEl) {
      if (prevEl.classList.contains("chwd")) {
        targetChwd = prevEl;
        break;
      }
      prevEl = prevEl.previousElementSibling;
    }

    // 未找到chwd则自动创建
    if (!targetChwd) {
      targetChwd = document.createElement("div");
      targetChwd.className = "chwd";
      // 新建a标签与i标签，填充pos文本
      const newA = document.createElement("a");
      const newI = document.createElement("i");
      newI.textContent = posText;
      newA.appendChild(newI);
      targetChwd.appendChild(newA);
      // 插入到.entry容器前面
      entryWrap.before(targetChwd);
    }

    // 缓存当前chwd内词性按钮映射关系
    const localMap = new Map();
    const aList = targetChwd.querySelectorAll(":scope > a");
    aList.forEach((aTag) => {
      const iTag = aTag.querySelector("i");
      if (!iTag) return;
      const key = iTag.innerHTML.trim();
      localMap.set(key, aTag);
    });

    // 匹配成功添加激活样式
    const matchA = localMap.get(posText);
    if (matchA) {
      matchA.classList.add("pos-match-active");
    }
  });
}

/**
 * 修剪指定元素内部所有文本节点的首尾空白
 * @param {HTMLElement|null} element - 需要处理的DOM元素，不传则处理页面全部文本
 */
function trimSingleElementText(element) {
  // 递归收集当前节点下全部文本节点
  function getTextNodes(node) {
    let nodes = [];
    if (node.nodeType === Node.TEXT_NODE) {
      nodes.push(node);
    } else {
      node.childNodes.forEach((child) => {
        nodes = nodes.concat(getTextNodes(child));
      });
    }
    return nodes;
  }

  // 判断是否传入元素，无参数则取整个页面body
  const rootNode = element || document.body;
  const allTextNodes = getTextNodes(rootNode);

  allTextNodes.forEach((textNode) => {
    const raw = textNode.textContent;
    const trimmed = raw.trim();
    if (raw !== trimmed) {
      textNode.textContent = trimmed;
    }
  });
}

/**
 * 全局清洗页面所有元素文本：去首尾空格 + 处理斜杠 /
 * 规则：
 * 1. 文本首尾空格全部清除
 * 2. 若处理后首字符是 /，直接删掉
 * 3. 文本中间所有 /，替换为 " / "（前后加空格）
 */
function cleanAllElementSlashText() {
  // 获取页面所有DOM元素
  const allElements = document.querySelectorAll("*");

  allElements.forEach((el) => {
    // 只处理纯文本节点，跳过只有子标签无自身文本的元素
    const childNodes = Array.from(el.childNodes);
    let hasTextModify = false;
    let newTextFragments = [];

    childNodes.forEach((node) => {
      // 判断是否为纯文本节点
      if (node.nodeType === Node.TEXT_NODE) {
        let rawText = node.textContent;

        // 步骤1：去除文本首尾空白
        let trimText = rawText.trim();

        // 步骤2：首字符是 / 则删除第一个斜杠
        if (trimText.startsWith("/")) {
          trimText = trimText.slice(1);
        }
        if (trimText.length === 0) {
          // 空文本直接保留，不处理
          newTextFragments.push(document.createTextNode(rawText));
          return;
        }

        // 步骤3：中间所有 / 替换为 空格+/+空格
        trimText = trimText.replace(/\//g, " / ");

        // 用清洗后的文本创建新文本节点
        const newTextNode = document.createTextNode(trimText);
        newTextFragments.push(newTextNode);
        hasTextModify = true;
      } else {
        // 非文本节点（标签）直接保留原样
        newTextFragments.push(node);
      }
    });

    // 仅当有文本修改时，替换元素内部子节点
    if (hasTextModify) {
      el.replaceChildren(...newTextFragments);
    }
  });
}

/**
 * 调整WordSet按钮位置：
 * 遍历所有.buttons，查找其子孙内的.category；将ws-head放进ws容器，整体移至buttons前，根据前置popup-button文本区分删除逻辑
 * 对应的样式见【.ws、.ws-head、.ws-head > a】
 */
function moveWordSetFromButtonsDescendant() {
  // 获取全部buttons并转为数组快照，避免DOM变动导致遍历异常
  const buttonsArr = Array.from(document.querySelectorAll(".buttons"));

  buttonsArr.forEach((buttonsEl) => {
    // 在当前buttons内部子孙查找.category
    const categoryEl = buttonsEl.querySelector(".category");
    if (!categoryEl) return;

    // 提取ws-head完整节点
    const wsHeadNode = categoryEl.querySelector(".ws-head");
    if (!wsHeadNode) return;

    // 创建外层单行容器ws
    const wsNode = document.createElement("span");
    wsNode.className = "ws";
    wsNode.appendChild(wsHeadNode);

    // 插入到当前buttons前方
    buttonsEl.before(wsNode);

    // ---------------- 删除逻辑分支 ----------------
    const categoryDirectParent = categoryEl.parentElement;
    // category的父亲的父亲
    const categoryGrandParent = categoryDirectParent.parentElement;
    // 前一个同级元素，确定就是 .popup-button
    const popupBtn = categoryGrandParent.previousElementSibling;

    if (popupBtn && popupBtn.classList.contains("popup-button")) {
      if (popupBtn.textContent.trim().toLowerCase() === "word sets") {
        // 先获取紧跟其后的at-link，再删除按钮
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
      // 不存在前置popup-button，执行原有逻辑
      categoryDirectParent.remove();
    }
  });
}

// DOM加载状态判断逻辑，适配外置JS放在<head>头部 / </body>底部两种引入场景
if (document.readyState === "loading") {
  /*
    场景1（实际运行是这种方式）：外置JS写在HTML<head>头部（页面DOM还未解析完成）
    此时文档状态为loading，必须监听DOMContentLoaded事件，等全部DOM解析完毕再执行处理函数
    否则querySelector会找不到页面元素，逻辑失效
  */
  document.addEventListener("DOMContentLoaded", () => {
    // 1.（必须放最前）清除所有或指定多个元素文本首尾空格函数，批量修剪pos、registerlab文本空格
    //trimSingleElementText();
    //document.querySelectorAll(".pos, .registerlab").forEach((el) => trimSingleElementText(el));
    cleanAllElementSlashText();

    // 2.圆点频率标记转换函数
    convertLevelDotToLabel();

    // 3.词性按钮匹配、自动创建chwd容器函数
    matchPosChangeChwdStyle();

    // 4.迁移WordSet模块
    moveWordSetFromButtonsDescendant();
  });
} else {
  /*
    场景2（原版朗文6EE版本方式）：外置JS写在HTML</body>末尾（页面DOM已经全部解析渲染完成）
    readyState不为loading，DOM节点已全部存在，无需监听等待，直接执行函数即可
  */
  trimAllElementText();
  convertLevelDotToLabel();
  matchPosChangeChwdStyle();
  moveWordSetFromButtonsDescendant();
}
