/**
 * 
 * @description HT for web顶层包
 * @namespace
 */
declare namespace ht {

	/**
	 * 通用组件包, 包括组件, 布局器等
	 * @namespace
	 */
	namespace ui {

		/**
		 * Drawable 绘制接口及实现类
		 * @namespace
		 */
		namespace drawable {

			/**
			 * Drawable 定义了绘制接口，此接口可用于绘制组件背景、图标等(如按钮的背景和图标)；
			 * 一个 Drawable 实例可用于多个组件，并在 draw 函数中通过参数区分；开发者如果需要自定义 Drawable，一般需要重写 draw 函数
			 * 
			 * @constructor
			 */
			export class Drawable {
				/**
				 * 派发属性变化事件
				 * @param  {String} property    属性名
				 * @param  {Object} oldValue    属性变化之前的值
				 * @param  {Object} newValue    属性变化之后的值
				 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
				 * @return {Boolean}             事件是否派发成功
				 */
				firePropertyChange(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

				/**
				 * 派发属性变化事件，{@link ht.ui.drawable.Drawable#firePropertyChange firePropertyChange} 的缩写
				 * @param  {String} property    属性名
				 * @param  {Object} oldValue    属性变化之前的值
				 * @param  {Object} newValue    属性变化之后的值
				 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
				 * @return {Boolean}             事件是否派发成功
				 */
				fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

				/**
				 * 增加属性事件变化监听函数
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
				 */
				addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

				/**
				 * 增加属性事件变化监听函数，{@link ht.ui.drawable.Drawable#addPropertyChangeListener addPropertyChangeListener} 的缩写
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
				 */
				mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

				/**
				 * 删除属性事件变化监听器
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 */
				removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

				/**
				 * 删除属性事件变化监听器，{@link ht.ui.drawable.Drawable#removePropertyChangeListener removePropertyChangeListener} 的缩写
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 */
				ump(listener: (event: object) => void, scope?: object): void;

				/**
				 * 绘制内容
				 * @param {Number} x 绘制范围的 x 坐标
				 * @param {Number} y 绘制范围的 y 坐标
				 * @param {Number} width 绘制范围的宽度
				 * @param {Number} height 绘制范围的高度
				 * @param {ht.Data} [data] 绘制相关的 Data 对象，如绘制树组件中节点的 icon 时，可以用此参数判断出当前在绘制哪个节点
				 * @param {ht.ui.View} view 当前在绘制的组件
				 * @param {HTMLElement} [dom] 当前在绘制的 dom 对象，绝大多数组件无需考虑这个参数(因为只有一个绘制 canvas)，特殊的是右键菜单，每个子菜单都是一个单独的 canvas，这种情况下才有这个参数
				 * @example // 下面这段代码绘制了一个矩形
				 * function MyDrawable() {
				 * 	MyDrawable.superClass.constructor.call(this);
				 * }
				 * ht.Default.def(MyDrawable, ht.ui.drawable.Drawable, {
				 * 	draw: function(x, y, width, height, data, view, dom) {
				 * 		var g = view.getRootContext(dom);
				 * 		g.beginPath();
				 * 		g.rect(x, y, width, height);
				 * 		g.fillStyle = 'red';
				 * 		g.fill();
				 * 	}
				 * });
				 */
				draw(x: number, y: number, width: number, height: number, data: ht.Data | null, view: ht.ui.View, dom?: HTMLElement): void;

				/**
				 * 获取可序列化的属性
				 * @return {Object} 属性 map
				 */
				getSerializableProperties(): object;
			}

			/**
			 * ColorDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法在绘制区域内绘制颜色
			 * @param {color} color 要绘制的颜色值
			 * @param {Number|Array} radius 绘制范围的圆角半径，配合此参数可绘制圆角矩形
			 */
			export class ColorDrawable extends Drawable {
				constructor(color: string, radius?: number | Array<number>);

				/**
				 * 获取要绘制的颜色
				 * @return {color} 要绘制的颜色值
				 */
				getColor(): string;

				/**
				 * 获取绘制范围的圆角半径
				 * @return {Number|Array} 圆角半径；如果是数组，则表示[左上圆角半径, 右上圆角半径, 左下圆角半径, 右下圆角半径]
				 */
				getRadius(): number | Array<number>;

				/**
				 * 设置要绘制的颜色
				 * @param {color} color 要绘制的颜色值，如'red'、'#00ff00' 等
				 */
				setColor(color: string): void;

				/**
				 * 设置绘制范围的圆角半径，配合此参数可绘制圆角矩形
				 * @param {Number|Array} radius 圆角半径；如果是数组，则表示[左上圆角半径, 右上圆角半径, 左下圆角半径, 右下圆角半径]
				 */
				setRadius(radius: number | Array<number>): void;
			}

			/**
			 * ImageDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法来绘制图片和矢量图；
			 * 提供了拉伸、染色等属性来控制绘制效果。
			 * @param {String|Object} image 要绘制的图片，可以是注册的图片名或图片路径或者矢量对象
			 * @param {String} [stretch] 拉伸方式，可选值为：'fill'|'uniform'|'centerUniform'|'center'|null(等同于 centerUniform)
			 * @param {color} [colorTint] 染色
			 * @param {rect} [rect] 图片矩形范围，格式为：{
			 *     x: 'left'|'right'|'center'|Number,
			 *     y: 'top'|'bottom'|'middle'|Number,
			 *     width: 'wrap_content'|'match_parent'|Number,
			 *     height: 'wrap_content'|'match_parent'|Number
			 * }
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 * @example
			 * button.setBackgroundDrawable(new ht.ui.drawable.ImageDrawable('node_image'));
			 */
			export class ImageDrawable extends Drawable {
				constructor(image: string | object, stretch?: string | null, colorTint?: string, rect?: {
					x?: number | string,
					y?: number | string,
					width?: number | string,
					height?: number | string
				});

				/**
				 * 获取要绘制的图片
				 * @return {String|Object} 要绘制的图片，可能是注册的图片名或图片路径或者矢量对象
				 */
				getImage(): string | object;

				/**
				 * 获取拉伸方式，默认为 'centerUniform'
				 * @return {String|null} 拉伸方式，可选值为：'fill'|'uniform'|'centerUniform'|'center'|null(等同于 centerUniform)
				 */
				getStretch(): string | null;

				/**
				 * 获取图片染色
				 * @return {color} 图片染色
				 */
				getColorTint(): string;

				/**
				 * 获取图片范围
				 * @return {rect} 图片范围
				 */
				getRect(): {
					x?: number | string,
					y?: number | string,
					width?: number | string,
					height?: number | string
				};

				/**
				 * 设置要绘制的图片
				 * @param {String|Object} image 要绘制的图片，可以是注册的图片名或图片路径或者矢量对象
				 */
				setImage(image: string | object): void;

				/**
				 * 设置拉伸方式
				 * @param {String|null} stretch 拉伸方式，可选值为：'fill'|'uniform'|'centerUniform'|'center'|null(等同于 'centerUniform')
				 */
				setStretch(stretch: string | null): void;

				/**
				 * 设置图片染色
				 * @param {color} color 颜色值
				 */
				setColorTint(color: string): void;

				/**
				 * 设置图片范围
				 * @param {rect} rect 矩形范围，格式为：{
				 *     x: 'left'|'right'|'center'|Number,
				 *     y: 'top'|'bottom'|'middle'|Number,
				 *     width: 'wrap_content'|'match_parent'|Number,
				 *     height: 'wrap_content'|'match_parent'|Number
				 * }
				 */
				setRect(rect: {
					x?: number | string,
					y?: number | string,
					width?: number | string,
					height?: number | string
				}): void;
			}

			/**
			 * NinePatchImageDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法来绘制九宫格图片，
			 * 九宫格图片格式遵循 Android 标准
			 * @param {String} image 要绘制的九宫格图片，可以是注册的图片名或图片路径
			 * @param {color} [colorTint] 染色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class NinePatchImageDrawable extends Drawable {
				constructor(image: string, colorTint?: string);

				/**
				 * 获取要绘制的九宫格图片
				 * @return {String} 要绘制的九宫格图片，可能是注册的图片名或图片路径
				 */
				getImage(): string;

				/**
				 * 获取图片染色
				 * @return {color} 图片染色
				 */
				getColorTint(): string;

				/**
				 * 设置要绘制的九宫格图片
				 * @param {String} image 要绘制的九宫格图片，可以是注册的图片名或图片路径
				 */
				setImage(image: string): void;

				/**
				 * 设置图片染色
				 * @param {color} color 颜色值
				 */
				setColorTint(color: string): void;
			}

			/**
			 * 此类用于绘制 Panel 和 Dialog 组件的 header 背景
			 * @param {Number} borderSize 边框宽度
			 * @param {color} borderColor 边框颜色
			 * @param {color} startColor 开始渐变色
			 * @param {color} endColor 结束渐变色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class PanelHeaderBackgroundDrawable extends Drawable {
				constructor(borderSize: number, borderColor: string, startColor?: string, endColor?: string);

				/**
				 * 获取边框宽度
				 * @return {Number} 边框宽度
				 */
				getBorderSize(): number;

				/**
				 * 获取边框颜色
				 * @return {color} 边框颜色
				 */
				getBorderColor(): string;

				/**
				 * 获取开始渐变色
				 * @return {color} 开始渐变色
				 */
				getStartColor(): string;

				/**
				 * 获取结束渐变色
				 * @return {color} 结束渐变色
				 */
				getEndColor(): string;

				/**
				 * 设置边框宽度
				 * @param {Number} borderSize 边框宽度
				 */
				setBorderSize(borderSize: number): void;

				/**
				 * 设置边框颜色
				 * @param {color} color 边框颜色
				 */
				setBorderColor(color: string): void;

				/**
				 * 设置开始渐变色
				 * @return {color} color 开始渐变色
				 */
				setStartColor(color: string): void;

				/**
				 * 设置结束渐变色
				 * @param {color} color 结束渐变色
				 */
				setEndColor(color: string): void;
			}

			/**
			 * 此类用于绘制 TabLayout 的标签头
			 * @param {Number} borderWidth 边框宽度
			 * @param {color} borderColor 边框颜色
			 * @param {color} background 背景颜色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class TabBackgroundDrawable extends Drawable {
				constructor(borderWidth: number, borderColor: string, background?: string);

				/**
				 * 获取边框宽度
				 * @return {Number} 宽度值
				 */
				getBorderWidth(): number;

				/**
				 * 获取边框颜色
				 * @return {color} 边框颜色
				 */
				getBorderColor(): string;

				/**
				 * 获取背景色
				 * @return {color} 背景色
				 */
				getBackground(): string;

				/**
				 * 设置边框宽度
				 * @param {Number} borderWidth 宽度值
				 */
				setBorderWidth(borderWidth: number): void;

				/**
				 * 设置边框颜色
				 * @param {color} borderColor 边框颜色
				 */
				setBorderColor(borderColor: string): void;

				/**
				 * 设置背景色
				 * @param {color} backgroundColor 背景色
				 */
				setBackground(backgroundColor: string): void;
			}

			/**
			 * 此类用于绘制 TabLayout 的标签头(分割线方式)
			 * @param {Number} lineWidth 分割线宽度
			 * @param {color} color 分割线颜色
			 * @param {String} position 位置，值为：outside|inside
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class TabBackgroundLineDrawable extends Drawable {
				constructor(lineWidth: number, color: string, position?: string);

				/**
				 * 获取分割线宽度
				 * @return {Number} 宽度值
				 */
				getLineWidth(): number;

				/**
				 * 获取分割线颜色
				 * @return {color} 颜色值
				 */
				getColor(): string;

				/**
				 * 获取分割线位置
				 * @return {String} 值为：outside|inside
				 */
				getPosition(): string;

				/**
				 * 设置分割线宽度
				 * @param {Number} width 宽度值
				 */
				setLineWidth(width: number): void;

				/**
				 * 设置分割线颜色
				 * @param {color} color 颜色值
				 */
				setColor(color: string): void;

				/**
				 * 设置分割线位置
				 * @param {String} position 位置，可选值为：outside|inside
				 */
				setPosition(position: string): void;
			}

			/**
			 * 此类用于 Slider 和 ProgressBar 组件的背景
			 * @param {color} startColor 开始渐变色
			 * @param {color} endColor 结束渐变色
			 * @param {Number} radius 圆角半径
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class SliderBarDrawable extends Drawable {
				constructor(startColor: string, endColor?: string, radius?: number);

				/**
				 * 获取开始渐变色
				 * @return {color} 开始渐变色
				 */
				getStartColor(): string;

				/**
				 * 获取结束渐变色
				 * @return {color} 结束渐变色
				 */
				getEndColor(): string;

				/**
				 * 获取圆角半径
				 * @return {Number} 圆角半径
				 */
				getRadius(): number;

				/**
				 * 设置开始渐变色
				 * @param {color} color 开始渐变色
				 */
				setStartColor(color: string): void;

				/**
				 * 设置结束渐变色
				 * @param {color} color 结束渐变色
				 */
				setEndColor(color: string): void;

				/**
				 * 设置圆角半径
				 * @param {Number} radius 圆角半径
				 */
				setRadius(radius: number): void;
			}

			/**
			 * 此类用于绘制 DateTimePane 中的选中背景(如日期、月份)
			 * @param {color} borderColor 边框颜色
			 * @param {color} background 背景颜色
			 * @param {Number|Boolean} radius 圆角，如果指定为 Boolean，则表示绘制一个圆形
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class DateTimePaneSelectGridDrawable extends Drawable {
				constructor(borderColor: string, background?: string, radius?: number | boolean);

				/**
				 * 获取边框颜色
				 * @return {color} 颜色值
				 */
				getBorderColor(): string;

				/**
				 * 获取背景颜色
				 * @return {color} 颜色值
				 */
				getBackground(): string;

				/**
				 * 获取圆角
				 * @return {Number|Boolean}
				 */
				getRadius(): number | boolean;

				/**
				 * 设置边框颜色
				 * @param {color} borderColor
				 */
				setBorderColor(borderColor: string): void;

				/**
				 * 设置背景色
				 * @param {color} background 颜色值
				 */
				setBackground(background: string): void;

				/**
				 * 设置圆角
				 * @param {Number|Boolean} radius 圆角值，如果为 Boolean 表示绘制一个圆形
				 */
				setRadius(radius: number | boolean): void;
			}

			/**
			 * 此类用于绘制箭头类型的面包屑导航中的导航按钮背景
			 * @param {Number} borderWidth 边框宽度
			 * @param {color} borderColor 边框颜色
			 * @param {color} background 背景色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class BreadcrumbItemBackgroundDrawable extends Drawable {
				constructor(borderWidth: number, borderColor?: string, background?: string);

				/**
				 * 获取导航按钮的边框颜色
				 * @return {color} 颜色值
				 */
				getBorderColor(): string;

				/**
				 * 设置导航按钮的边框颜色
				 * @param {color} color 颜色值，如'red'、'#00ff00' 等
				 */
				setBorderColor(color: string): void;

				/**
				 * 获取导航按钮的边框宽度
				 * @return {Number} 宽度值
				 */
				getBorderWidth(): number;

				/**
				 * 设置导航按钮的边框宽度
				 * @param {Number} width 宽度值
				 */
				setBorderWidth(width: number): void;

				/**
				 * 获取导航按钮的背景色
				 * @return {color} 背景色
				 */
				getBackground(): string;

				/**
				 * 设置导航按钮的背景色
				 * @param {color} color 背景色
				 */
				setBackground(color: string): void;
			}

			/**
			 * ContextMenuScrollIndicatorDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法在绘制区域内绘制滚动指示
			 * @param {String} direction 方向，值为 up|down
			 * @param {color} backgroundColor 背景色
			 * @param {color} foregroundColor 前景色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class ContextMenuScrollIndicatorDrawable extends Drawable {
				constructor(direction: string, backgroundColor: string, foregroundColor: string);

				/**
				 * 获取绘制方向
				 * @return {String}
				 */
				getDirection(): string;

				/**
				 * 设置绘制方向
				 * @param {String} direction 值为 up|down
				 */
				setDirection(direction: string): void;

				/**
				 * 获取背景颜色
				 * @return {color}
				 */
				getBackgroundColor(): string;

				/**
				 * 设置背景颜色
				 * @param {color} backgroundColor
				 */
				setBackgroundColor(backgroundColor: string): void;

				/**
				 * 获取前景颜色
				 * @return {color}
				 */
				getForegroundColor(): string;

				/**
				 * 设置前景颜色
				 * @param {color} foregroundColor
				 */
				setForegroundColor(foregroundColor: string): void;
			}

			/**
			 * GradientColorDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法在绘制区域内绘制渐进色
			 * @param {color} startColor 开始渐变色
			 * @param {color} endColor 结束渐变色
			 * @param {string} gradientType 渐变类型，例：linear.southwest
			 * @param {Number|Array} radius 绘制范围的圆角半径，配合此参数可绘制圆角矩形；如果是数组，则表示[左上圆角半径, 右上圆角半径, 左下圆角半径, 右下圆角半径]
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class GradientColorDrawable extends Drawable {
				constructor(startColor: string, endColor: string, gradientType: string, radius?: number | Array<number>);

				/**
				 * 获取开始渐变色
				 * @return {color}
				 */
				getStartColor(): string;

				/**
				 * 设置开始渐变色
				 * @param {color} startColor 开始渐变色
				 */
				setStartColor(startColor: string): void;

				/**
				 * 获取结束渐变色
				 * @return {color}
				 */
				getEndColor(): string;

				/**
				 * 设置结束渐变色
				 * @param {color} endColor 结束渐变色
				 */
				setEndColor(endColor: string): void;

				/**
				 * 获取渐变类型
				 * @return {string}
				 */
				getGradientType(): string;

				/**
				 * 设置渐变类型
				 * @param {string} gradientType 渐变类型，例：linear.southwest
				 */
				setGradientType(gradientType: string): void;

				/**
				 * 获取圆角
				 * @return {Number|Array}
				 */
				getRadius(): number | Array<number>;

				/**
				 * 设置绘制范围的圆角半径，配合此参数可绘制圆角矩形
				 * @param {Number|Array} radius 圆角半径；如果是数组，则表示[左上圆角半径, 右上圆角半径, 左下圆角半径, 右下圆角半径]
				 */
				setRadius(radius: number | Array<number>): void;
			}

			/**
			 * 此类用于绘制按钮组中按钮的背景和边框，通过配置按钮的 background 来使用
			 * @param {color} color 边框颜色
			 * @param {color} background 背景颜色
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class GroupButtonBackgroundDrawable extends Drawable {
				constructor(color: string, background?: string);

				/**
				 * 获取边框颜色
				 * @return {color}
				 */
				getColor(): string;

				/**
				 * 设置边框颜色
				 * @param {color} color 边框颜色
				 */
				setColor(color: string): void;

				/**
				 * 获取背景颜色
				 * @return {color}
				 */
				getBackground(): string;

				/**
				 * 设置背景颜色
				 * @param {color} background 背景颜色
				 */
				setBackground(background: string): void;
			}

			/**
			 * StripedRowBackgroundDrawable 类从 ht.ui.drawable.Drawable 继承，重写了 draw 方法在绘制区域内绘制斑马线颜色，一般用于 listView 等含有 getRowDatas 方法的 dataModel 组件
			 * @param {colors} colors 颜色数组
			 * @constructor
			 * @extends ht.ui.drawable.Drawable
			 */
			export class StripedRowBackgroundDrawable extends Drawable {
				constructor(colors: Array<string>);

				/**
				 * 获取颜色数组
				 * @return {color}
				 */
				getColors(): Array<string>;

				/**
				 * 设置颜色数组
				 * @param {colors} colors 颜色数组
				 */
				setColors(colors: Array<string>): void;
			}
		}

		/**
		 * Border 绘制接口及实现类
		 * @namespace
		 */
		namespace border {

			/**
			 * Border 用于绘制组件边框，开发者如果需要自定义边框，需要继承此类并重写 drawBorder 函数
			 * @constructor
			 * @example
			 * // 下面这段代码绘制了一个直线边框
			 * function MyBorder() {
			 * 	MyBorder.superClass.constructor.call(this);
			 * }
			 * ht.Default.def(MyBorder, ht.ui.border.Border, {
			 *  getLeft: function() {return 1;},
			 *  getTop: function() {return 1;},
			 *  getBottom: function() {return 1;},
			 *  getRight: function() {return 1;},
			 * 	draw: function(x, y, width, height, view, dom) {
			 * 		var g = view.getRootContext(dom);
			 * 		g.beginPath();
			 * 		g.rect(x, y, width, height);
			 * 		g.lineWidth = 1;
			 * 		g.strokeStyle = 'red';
			 * 		g.stroke();
			 * 	}
			 * });
			 */
			export class Border {
				/**
				 * 派发属性变化事件
				 * @param  {String} property    属性名
				 * @param  {Object} oldValue    属性变化之前的值
				 * @param  {Object} newValue    属性变化之后的值
				 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
				 * @return {Boolean}             事件是否派发成功
				 */
				firePropertyChange(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

				/**
				 * 派发属性变化事件，{@link ht.ui.drawable.Drawable#firePropertyChange firePropertyChange} 的缩写
				 * @param  {String} property    属性名
				 * @param  {Object} oldValue    属性变化之前的值
				 * @param  {Object} newValue    属性变化之后的值
				 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
				 * @return {Boolean}             事件是否派发成功
				 */
				fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

				/**
				 * 增加属性事件变化监听函数
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
				 */
				addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

				/**
				 * 增加属性事件变化监听函数，{@link ht.ui.drawable.Drawable#addPropertyChangeListener addPropertyChangeListener} 的缩写
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
				 */
				mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

				/**
				 * 删除属性事件变化监听器
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 */
				removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

				/**
				 * 删除属性事件变化监听器，{@link ht.ui.drawable.Drawable#removePropertyChangeListener removePropertyChangeListener} 的缩写
				 * @param {function} listener 监听器函数
				 * @param {Object} [scope]    函数域
				 */
				ump(listener: (event: object) => void, scope?: object): void;

				/**
				 * 此边框是否使用 CSS 设置 border
				 * @return {Boolean} 是否是 CSS border
				 */
				isCSSBorder(): boolean;

				/**
				 * 返回边框左侧的宽度
				 * @return {Number} 左侧宽度
				 */
				getLeft(): number;

				/**
				 * 返回边框右侧的宽度
				 * @return {Number} 右侧宽度
				 */
				getRight(): number;

				/**
				 * 返回边框顶部的高度
				 * @return {Number} 顶部高度
				 */
				getTop(): number;

				/**
				 * 返回边框底部的高度
				 * @return {Number} 底部高度
				 */
				getBottom(): number;

				/**
				 * 绘制 border，如果自定义 border，都需要重写此函数
				 * @param {Number} x 绘制范围的 x 坐标
				 * @param {Number} y 绘制范围的 y 坐标
				 * @param {Number} width 绘制范围的宽度
				 * @param {Number} height 绘制范围的高度
				 * @param {ht.ui.View} view 当前在绘制的组件
				 * @param {HTMLElement} [dom] 当前在绘制的 dom 对象，绝大多数组件无需考虑这个参数(因为只有一个绘制 canvas)，特殊情况下如右键菜单，每个子菜单都是一个单独的 canvas，这种情况下才有这个参数
				 */
				drawBorder(x: number, y: number, width: number, height: number, view: ht.ui.View, dom?: HTMLElement): void;

				/**
				 * border 被卸载时调用，只有 CSS border 才需要重写这个函数将 CSS 清除，一般用 canvas 绘制的 border 无需重写此函数
				 * @param {Number} x 绘制范围的 x 坐标
				 * @param {Number} y 绘制范围的 y 坐标
				 * @param {Number} width 绘制范围的宽度
				 * @param {Number} height 绘制范围的高度
				 * @param {ht.ui.View} view 当前在绘制的组件
				 * @param {HTMLElement} [dom] 当前在绘制的 dom 对象，绝大多数组件无需考虑这个参数(因为只有一个绘制 canvas)，特殊情况下如右键菜单，每个子菜单都是一个单独的 canvas，这种情况下才有这个参数
				 */
				tearDownBorder(x: number, y: number, width: number, height: number, view: ht.ui.View, dom?: HTMLElement): void;

				/**
				 * 获取可序列化的属性
				 * @return {Object} 属性 map
				 */
				getSerializableProperties(): object;
			}

			/**
			 * LineBorder 类从 ht.ui.border.Border 继承，在组件的画布上绘制直线边框
			 * @param {Number} [width] 边框宽度
			 * @param {color} [color] 边框颜色
			 * @param {Number|Array} [radius] 圆角半径
			 * @constructor
			 * @extends {ht.ui.border.Border}
			 * @example
			 * button.setBorder(new ht.ui.border.LineBorder(1, 'red'));
			 */
			export class LineBorder extends Border {
				constructor(width: number, color?: string, radius?: number | Array<number>);

				/**
				 * 返回边框宽度
				 * @return {Number} 边框宽度，默认为 1
				 */
				getWidth(): number;

				/**
				 * 返回边框颜色
				 * @return {color} 边框颜色值，默认为 'black'
				 */
				getColor(): string;

				/**
				 * 返回边框圆角半径
				 * @return {Number|Array} 边框圆角半径
				 */
				getRadius(): number | Array<number>;

				/**
				 * 设置边框宽度
				 * @param {Number} width 边框宽度，默认为 1
				 */
				setWidth(width: number): void;

				/**
				 * 设置边框颜色
				 * @param {color} color 边框颜色值，默认为 'black'
				 */
				setColor(color: string): void;

				/**
				 * 设置边框圆角半径
				 * @param {Number|Array} radius 边框圆角半径，如果为数组则表示：[左上角圆角, 右上角圆角, 右下角圆角, 左下角圆角]
				 */
				setRadius(radius: number | Array<number>): void;
			}

			/**
			 * CSSBorder 类从 ht.ui.border.Border 继承，用 CSS 样式设置组件边框；注意此 border 不能应用于右键菜单组件
			 * @param {Number|Array} [width] 边框宽度
			 * @param {color|Array} [color] 边框颜色
			 * @param {String} [style] 边框样式，如 solid、dashed 等
			 * @constructor
			 * @extends {ht.ui.border.Border}
			 * @example
			 * button.setBorder(new ht.ui.border.CSSBorder(1, 'red', 'dashed'));
			 */
			export class CSSBorder extends Border {
				constructor(width: number | Array<number>, color?: string | Array<string>, style?: string);

				/**
				 * 返回边框宽度
				 * @return {Number|Array} 边框宽度，默认为 1
				 */
				getWidth(): number | Array<number>;

				/**
				 * 返回边框颜色
				 * @return {color|Array} 边框颜色值，默认为 'black'
				 */
				getColor(): string | Array<string>;

				/**
				 * 返回边框样式
				 * @return {String|Array} 边框样式，默认为 'solid'
				 */
				getStyle(): string | Array<string>;

				/**
				 * 设置边框宽度
				 * @param {Number|Array} width 边框宽度，默认为 1；如果为数组，表示[上边框宽度、右边框宽度、下边框宽度、左边框宽度]
				 */
				setWidth(width: number | Array<number>): void;

				/**
				 * 设置边框颜色
				 * @param {color|Array} color 边框颜色值，默认为 'black'；如果为数组，表示[上边框颜色、右边框颜色、下边框颜色、左边框颜色]
				 */
				setColor(color: string | Array<string>): void;

				/**
				 * 设置边框样式
				 * @param {String|Array} style 边框样式，默认为 'solid'；如果为数组，表示[上边框样式、右边框样式、下边框样式、左边框样式]
				 */
				setStyle(style: string | Array<string>): void;
			}

			/**
			 * IndividualLineBorder 类从 ht.ui.border.Border 继承，在组件的画布上绘制直线边框；
			 * 与 LineBorder 不同的是，此边框可以单独绘制某一个或几个方向的边框
			 * @param {Number} [top] 顶部边框高度
			 * @param {Number} [right] 右侧边框宽度
			 * @param {Number} [bottom] 底部边框高度
			 * @param {Number} [left] 左侧边框宽度
			 * @param {color} [color] 边框颜色
			 * @constructor
			 * @extends {ht.ui.border.Border}
			 * @example
			 * // 只在顶部绘制边框
			 * button.setBorder(new ht.ui.border.IndividualLineBorder(1, 0, 0, 0, 'red'));
			 */
			export class IndividualLineBorder extends Border {
				constructor(top: number, right?: number, bottom?: number, left?: number, color?: string);

				/**
				 * 返回边框颜色
				 * @return {color} 边框颜色值，默认为 'black'
				 */
				getColor(): string;

				/**
				 * 设置边框颜色
				 * @param {color} color 边框颜色值，默认为 'black'
				 */
				setColor(color: string): void;

				/**
				 * 设置边框顶部高度
				 * @param {Number} top 边框顶部高度，默认为 0
				 */
				setTop(top: number): void;

				/**
				 * 设置边框右侧宽度
				 * @param {Number} right 边框右侧宽度，默认为 0
				 */
				setRight(right: number): void;

				/**
				 * 设置边框底部高度
				 * @param {Number} bottom 边框底部高度，默认为 0
				 */
				setBottom(bottom: number): void;

				/**
				 * 设置边框左侧宽度
				 * @param {Number} left 边框左侧宽度，默认为 0
				 */
				setLeft(left: number): void;
			}

			/**
			 * ht.ui.Popover 容器使用的边框，支持绘制三角箭头
			 * @param {Number} [width] 边框宽度
			 * @param {color} [color] 边框颜色
			 * @constructor
			 * @extends {ht.ui.border.Border}
			 */
			export class PopoverBorder extends Border {
				constructor(width: number, color?: string);

				/**
				 * 返回边框宽度
				 * @return {Number} 边框宽度，默认为 1
				 */
				getWidth(): number;

				/**
				 * 返回边框颜色
				 * @return {color} 边框颜色值，默认为 '#e6e6e6'
				 */
				getColor(): string;

				/**
				 * 设置边框宽度
				 * @param {Number} width 边框宽度，默认为 1
				 */
				setWidth(width: number): void;

				/**
				 * 设置边框颜色
				 * @param {color} color 边框颜色值，默认为 '#e6e6e6'
				 */
				setColor(color: string): void;
			}

			/**
			 * FocusLineBorder 类从 ht.ui.border.Border 继承，在组件的画布上根据组件 focus 状态绘制不同颜色的直线边框；使用此边框时需要将组件的 redrawOnFocus 属性设为 true
			 * @param {Number|Array} [width] 边框宽度
			 * @param {color} [color] 边框颜色
			 * @param {focusColor} [focusColor] focus 状态时的边框颜色
			 * @param {Number|Array} [radius] 圆角半径
			 * @constructor
			 * @extends {ht.ui.border.Border}
			 * @example
			 * button.setBorder(new ht.ui.border.FocusLineBorder(1, 'red', 'green'));
			 * button.setRedrawOnFocus(true);
			 */
			export class FocusLineBorder extends Border {
				constructor(width: number | Array<number>, color: string, focusColor: string, radius?: number | Array<number>);

				/**
				 * 返回边框宽度
				 * @return {Number|Array} 边框宽度，默认为 1
				 */
				getWidth(): number | Array<number>;

				/**
				 * 返回边框颜色
				 * @return {color} 颜色值
				 */
				getColor(): string;

				/**
				 * 返回 focus 状态时的边框颜色
				 * @return {color} 颜色值
				 */
				getFocusColor(): string;

				/**
				 * 返回边框圆角半径
				 * @return {Number|Array} 边框圆角半径
				 */
				getRadius(): number | Array<number>;

				/**
				 * 设置边框宽度
				 * @param {Number|Array} width 边框宽度，默认为 1；如果为数组表示：[上边框宽度、右边框宽度、下边框宽度、左边框宽度]
				 */
				setWidth(width: number | Array<number>): void;

				/**
				 * 设置边框颜色
				 * @param {color} color 颜色值
				 */
				setColor(color: string): void;

				/**
				 * 设置 focus 状态时的边框颜色
				 * @param {color} focusColor 颜色值
				 */
				setFocusColor(focusColor: string): void;

				/**
				 * 设置边框圆角半径
				 * @param {Number|Array} radius 边框圆角半径，如果为数组则表示：[左上角圆角, 右上角圆角, 右下角圆角, 左下角圆角]
				 */
				setRadius(radius: number | Array<number>): void;
			}
		}

		/**
		 * 列表(表格)编辑器接口及实现类
		 * @namespace
		 */
		namespace editor {

			/**
			 * TreeView、ListView 中的行数据、TableView、TreeTableView 中的单元格和 PropertyView 中的属性的编辑器接口；
			 * 此接口提供了一些回调函数(isEditable、initEditorView、afterLayout、beforeRemove、getEditorValue)可供重写以自定义自己的编辑器，并提供 stopEditing 和 cancelEditing 两个函数控制编辑器结束编辑
			 * 通过 addEditorListener 可监听的事件：
			 * <table class="params table table-striped">
			 * <thead>
			 * <th>事件名</th>
			 * <th>事件对象</th>
			 * <th>描述</th>
			 * </thead>
			 * <tbody>
			 * <tr>
			 * <td class="name"><code>stop</code></td>
			 * <td>{ kind: 'stop' }</td>
			 * <td>结束编辑时派发</td>
			 * </tr>
			 * <tr>
			 * <td class="name"><code>cancel</code></td>
			 * <td>{ kind: 'cancel' }</td>
			 * <td>取消编辑时派发</td>
			 * </tr>
			 * </tbody>
			 * </table>
			 * @constructor
			 */
			export class Editor {
				/**
				 * 是否可编辑；编辑之前此函数被调用，默认只有 event 是双击事件才返回 true
				 * @param {Event} event 交互对象
				 * @return {Boolean} 是否可编辑
				 */
				isEditable(event: object): boolean;

				/**
				 * 增加编辑器事件监听器
				 * @param {Function} listener 监听器函数
				 * @param {Object} [scope] 监听器函数域
				 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
				 */
				addEditorListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

				/**
				 * 获取编辑器组件
				 * @param {ht.Data} data 数据元素
				 * @param {ht.ui.Column|ht.ui.Property} column 列对象或属性对象
				 * @param {ht.ui.View} view 当前正在编辑的视图组件，如 ListView
				 * @return {ht.ui.View} 编辑器组件，如文本框等
				 */
				getEditorView(data: ht.Data, column: ht.ui.Column, view: ht.ui.View): ht.ui.View;

				/**
				 * 编辑器组件布局完成后调用此函数，可以重写此函数做组件的初始化工作，如打开下拉框
				 * @param {ht.ui.View} view 编辑器组件，如文本框等
				 */
				afterLayout(view: ht.ui.View): void;

				/**
				 * 编辑器组件移除之前调用此函数，可以重写此函数做组件的清理工作，如关闭下拉框
				 * @param {ht.ui.View} view 编辑器组件，如文本框等
				 */
				beforeRemove(view: ht.ui.View): void;

				/**
				 * 结束编辑并保存编辑器组件的值；在 initEditorView 函数中创建组件时应当监听相应事件(如文本框敲击回车)调用此函数结束编辑
				 */
				stopEditing(): void;

				/**
				 * 结束编辑并丢弃编辑器组件里的值；在 initEditorView 函数中创建组件时应当监听相应事件(如文本框敲击回车)调用此函数结束编辑，编辑器组件的值将被丢弃
				 */
				cancelEditing(): void;

				/**
				 * 派发值变化事件；如果希望编辑器组件(如 Slider)的值在改变时立即(而不是结束编辑时)同步到正在编辑的视图组件中，应该监听编辑器组件相关事件，并调用此函数将编辑器组件的值派发出去
				 * @param {Object} value 编辑器组件的值
				 */
				fireValueChange(value: any): void;

				/**
				 * 返回编辑器组件的值
				 * @return {Object} 编辑器组件的值
				 */
				getEditorValue(): any;

				/**
				 * 创建并返回编辑器组件；如果 isEditable 返回 true，此函数将会被调用；此函数只回调一次(初始化)，后续获取编辑器组件应该调用 getEditorView
				 * @param {ht.ui.View} view 当前正在编辑的视图组件，如 ListView
				 * @param {ht.Data} data 数据元素
				 * @param {Object} value 当前值
				 * @param {ht.ui.Column|ht.ui.Property} column 列对象或属性对象
				 * @return {ht.ui.View} 编辑器组件，如文本框等
				 */
				initEditorView(view: ht.ui.View, data: ht.Data, value: any, column: ht.ui.Column | ht.ui.Property): void;
			}

			/**
			 * 文本编辑器，重写了 getEditorView 函数创建文本框(TextField) 作为编辑器组件
			 * @constructor
			 * @extends {ht.ui.editor.Editor}
			 */
			export class StringEditor extends Editor {

			}

			/**
			 * 数字编辑器
			 * @constructor
			 * @extends {ht.ui.editor.StringEditor}
			 */
			export class NumberEditor extends Editor {

			}


			/**
			 * 整数编辑器
			 * @constructor
			 * @extends {ht.ui.editor.StringEditor}
			 */
			export class IntEditor extends Editor {

			}


			/**
			 * 颜色编辑器，重写了 getEditorView 函数创建颜色选择器(ColorPicker) 作为编辑器组件
			 * @constructor
			 * @extends {ht.ui.editor.Editor}
			 */
			export class ColorEditor extends Editor {

			}

		}

		/**
		 * 列数据，用于定义表格组件的列信息，包含列名称、类型以及自定义渲染和编辑单元格等信息
		 * 样式属性(不含从父类继承)：paddingLeft, paddingRight, align
		 * @constructor
		 * @extends {ht.Data}
		 */
		export class Column extends ht.Data {
			/**
			 * 将要显示的值传入此方法格式化处理并返回，一般用于将数字转换更易读的文本格式
			 * @param {Object} value 格式化之前值
			 * @param {ht.Data} data 数据元素
			 * @return {Object} 格式化之后的值
			 */
			formatValue(value: any, data?: ht.Data): any;

			/**
			 * 自定义要显示的单元格内容
			 * @param {ht.Data} data 数据元素
			 * @param {ht.ui.Column} column 列
			 * @param {ht.ui.View} view 视图组件
			 * @return {Object} 自定义的显示内容
			 */
			getValue(data: ht.Data, column: ht.ui.Column, view: ht.ui.View): any;

			/**
			 * 获取列的属性类型，值列表如下：
			 * null: 默认类型，如 name 为 age，采用g etAge() 和 setAge(98) 的 get/set 或 is/set 方式存取
			 * style: 如 name 为 age，采用 getStyle('age') 和 setStyle('age', 98) 的方式存取
			 * field：如 name  为age，采用 data.age 和 data.age = 98 的方式存取
			 * attr：如 name 为 age，采用 getAttr('age') 和 setAttr('age', 98) 的方式存取
			 * @return {String|null}
			 */
			getAccessType(): string | null;

			/**
			 * 获取文字(表头和内容)的水平对齐方式，可用值有 left|right|center，默认为 left
			 * @return {String}
			 */
			getAlign(): string;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取排序状态
			 * 
			 * asc: 升序
			 * desc: 降序
			 * </ul>
			 * @return {String}
			 */
			getSortOrder(): string;

			/**
			 * 获取提示文字
			 * @param {ht.Data} data 数据元素
			 * @param {ht.ui.TableView} tableView 视图对象
			 * @return {String}
			 */
			getToolTip(data?: ht.Data, tableView?: ht.ui.TableView): string;

			/**
			 * 获取值类型，值类型用于提示组件提供合适的 renderer 渲染
			 * null：默认类型，显示为文本方式
			 * string：字符串类型，显示为文本方式
			 * boolean：布尔类型，显示为勾选框
			 * color：颜色类型，以填充背景色的方式显示
			 * int：整型类型，文本编辑器改变值时自动通过 parseInt 进行转换
			 * number：浮点数类型，文本编辑器改变值时自动通过 parseFloat 转换
			 * @return {String|null}
			 */
			getValueType(): string | null;

			/**
			 * 获取列宽度, 默认为 80
			 * @return {Number} 宽度值
			 */
			getWidth(): number;

			/**
			 * 获取统计方式
			 * @return {String} 统计方式
			 */
			getSummary(): string;

			/**
			 * 判断该列是否允许多选时批量编辑
			 * @return {Boolean} 是否可批量编辑
			 */
			isBatchEditable(): boolean;

			/**
			 * 判断此列是否可编辑
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否可编辑
			 */
			isEditable(data: ht.Data): boolean;

			/**
			 * 判断当前列是否可排序
			 * @return {Boolean} 是否可排序
			 */
			isSortable(): boolean;

			/**
			 * 获取列左侧内边距
			 * @return {Number} 左侧内边距
			 */
			getPaddingLeft(): number;

			/**
			 * 获取列右侧内边距
			 * @return {Number} 右侧内边距
			 */
			getPaddingRight(): number;

			/**
			 * 判断当前列是否是否可见
			 * @return {Boolean} 是否可见
			 */
			isVisible(): boolean;

			/**
			 * 获取列的编辑类, 如 'ht.editor.StringEditor'
			 * @return {String|function} 编辑器类或类名
			 */
			getEditorClass(): string | Function;

			/**
			 * 设置列的属性类型，可选值如下：
			 * 
			 * null: 默认类型，如 name 为 age，采用 getAge() 和 setAge(98) 的 get/set 或 is/set 方式存取
			 * style: 如 name 为 age，采用 getStyle('age') 和 setStyle('age', 98) 的方式存取
			 * field：如 name 为 age，采用 data.age 和 data.age = 98 的方式存取
			 * attr：如 name 为 age，采用 getAttr('age') 和 setAttr('age', 98) 的方式存取
			 * @param {String|null} accessType
			 */
			setAccessType(accessType: string | null): void;

			/**
			 * 设置文字的水平对齐方式，可用值有 left|right|center，默认为 left
			 * @param {String} align 对齐方式
			 */
			setAlign(align: string): void;

			/**
			 * 设置列是否允许多选时批量编辑
			 * @param {Boolean} batchEditable 是否可批量编辑
			 */
			setBatchEditable(batchEditable: boolean): void;

			/**
			 * 设置此列是否可编辑
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置列是否可排序
			 * @param {Boolean} sortable 是否允许排序
			 */
			setSortable(sortable: boolean): void;

			/**
			 * 设置排序函数
			 * @param {Function} func 排序函数
			 */
			setSortFunc(func: (a: any, b: any) => boolean): void;

			/**
			 * 设置排序状态
			 * asc: 升序
			 * desc: 降序
			 * @param {String} sortOrder
			 */
			setSortOrder(sortOrder: string): void;

			/**
			 * 设置值类型，值类型用于提示组件提供合适的 renderer 渲染
			 * 
			 * null：默认类型，显示为文本方式
			 * string：字符串类型，显示为文本方式
			 * boolean：布尔类型，显示为勾选框
			 * color：颜色类型，以填充背景色的方式显示
			 * int：整型类型，文本编辑器改变值时自动通过 parseInt 进行转换
			 * number：浮点数类型，文本编辑器改变值时自动通过 parseFloat 转换
			 * </ul>
			 * @param {String|null} type 值类型
			 */
			setValueType(type: string | null): void;

			/**
			 * 设置列是否是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setVisible(visible: boolean): void;

			/**
			 * 设置列宽度
			 * @param {Number} width 宽度值，如果值为负数表示占据表格剩余空间的百分比，如 -0.1，表示当前列的宽度为表格剩余宽度的百分之十
			 */
			setWidth(width: number): void;

			/**
			 * 设置统计方式；统计数据显示在 TableFooter 组件中
			 * @param {String} summary 统计方式，支持：sum|min|max|average|first
			 */
			setSummary(summary: string): void;

			/**
			 * 设置列左侧内边距
			 * @param {Number} paddingLeft 左侧内边距
			 */
			setPaddingLeft(paddingLeft: number): void;

			/**
			 * 获取列右侧内边距
			 * @param {Number} paddingRight 右侧内边距
			 */
			setPaddingRight(paddingRight: number): void;

			/**
			 * 设置列的编辑类, 如 'ht.editor.StringEditor'
			 * @param {String|function} editorClass 编辑器类或类名
			 */
			setEditorClass(editorClass: string | Function): void;

			/**
			 * 获取锁定方式
			 * @return {String}
			 */
			getFixed(): string;

			/**
			 * 设置锁定方式；锁定列固定显示在表格左侧或右侧，不会跟随横向滚动条滚动
			 * @param {String} fixed 'left' 或者 'right'
			 */
			setFixed(fixed: string): void;
		}

		/**
		 * 枚举列，对枚举数据提供渲染和编辑功能
		 * @constructor
		 * @extends {ht.ui.Column}
		 * @example
		 * var column = new ht.ui.EnumColumn();
		 * column.setDatas([
		 *      {
		 *          icon: 'node_icon',
		 *          id: 0,
		 *          label: 'Female'
		 *      },
		 *      {
		 *          icon: 'shape_icon',
		 *          id: 1,
		 *          label: 'Male
		 *      }
		 * ]);
		 * 
		 * columnModel.add(column);
		 */
		export class EnumColumn extends Column {
			/**
			 * 设置枚举数据
			 * @param {Array} datas 枚举数组
			 */
			setDatas(datas: Array<any>): void;

			/**
			 * 获取枚举数组
			 * @return {Array} 枚举数据
			 */
			getDatas(): Array<any>;

			/**
			 * 设置编辑时的下拉框是否是只读的
			 * @param {Boolean} readOnly 只读
			 */
			setReadOnly(readOnly: boolean): void;

			/**
			 * 获取编辑时的下拉框是否是只读的
			 * @return {Boolean} 只读
			 */
			isReadOnly(): boolean;

			/**
			 * 设置下拉模板属性配置表
			 * @param {Object} config 属性配置表
			 * @example
			 * column.setDropDownConfig({
			 * 	'width': 100, // 下拉框宽度
			 * 	'height': 100, // 下拉框高度
			 * 	'dropDownView.background': 'red' // dropDownView.xxx 用来设置下拉组件的属性
			 * });
			 * @param config 
			 */
			setDropDownConfig(config: object): void;

			/**
			 * 获取下拉模板属性配置表
			 * @return {Object} 属性配置表
			 */
			getDropDownConfig(): object;

			/**
			 * 获取数据对象中的 id 属性名
			 * @return {String} 属性名
			 */
			getValueField(): string;

			/**
			 * 设置数据对象中的 id 属性名
			 * @param {String} valueField 属性名
			 */
			setValueField(valueField: string): void;

			/**
			 * 获取数据对象中用于显示的属性，默认为 label
			 * @return {String} 属性名
			 */
			getDisplayField(): string;

			/**
			 * 设置数据对象中用于显示的属性
			 * @param {String} displayField 属性名，默认为 label
			 */
			setDisplayField(displayField: string): void;

			/**
			 * 获取数据对象中的图标属性名，默认为 icon
			 * @return {String} 属性名
			 */
			getIconField(): string;

			/**
			 * 设置数据对象中的图标属性名
			 * @param {String} iconField 属性名，默认为 icon
			 * @param iconField 
			 */
			setIconField(iconField: string): void;
		}

		/**
		 * 分组列，只用于对普通列进行分组，不能用使用排序、编辑等功能
		 * @constructor
		 * @extends {ht.ui.Column}
		 * @example
		 * var column1 = new ht.ui.Column();
		 * // init column1
		 * 
		 * var column2 = new ht.ui.Column();
		 * // init column2
		 * 
		 * var groupColumn = new ht.ui.GroupColumn();
		 * groupColumn.setName('Group Column');
		 * groupColumn.addChild(column1);
		 * groupColumn.addChild(column2);
		 * 
		 * columnModel.add(column1);
		 * columnModel.add(column2);
		 * columnModel.add(groupColumn);
		 */
		export class GroupColumn extends Column {
			/**
			 * 增加子列
			 * @param {ht.ui.Column} column 被嵌套的列
			 */
			addChild(column: ht.ui.Column): void;

			/**
			 * 删除子列
			 * @param {ht.ui.Column} column 被嵌套的列
			 */
			removeChild(column: ht.ui.Column): void;
		}

		/**
		 * 属性元素，用于定义属性表组件中的属性
		 * @constructor
		 * @extends {ht.Data}
		 */
		export class Property extends ht.Data {
			/**
			 * 将要显示的值传入此方法格式化处理并返回，一般用于将数字转换更易读的文本格式
			 * @param {ht.Data} data 数据元素
			 * @param {Object} value 格式化之前值
			 * @return {Object} 格式化之后的值
			 */
			formatValue(data: ht.Data, value: any): any;

			/**
			 * 获取属性访问类型，值列表如下：
			 * 
			 * null: 默认类型，如 name 为 age，采用g etAge() 和 setAge(98) 的 get/set 或 is/set 方式存取
			 * style: 如 name 为 age，采用 getStyle('age') 和 setStyle('age', 98) 的方式存取
			 * field：如 name  为age，采用 data.age 和 data.age = 98 的方式存取
			 * attr：如 name 为 age，采用 getAttr('age') 和 setAttr('age', 98) 的方式存取
			 * </ul>
			 * @return {String|null}
			 */
			getAccessType(): string | null;

			/**
			 * 获取文字的水平对齐方式，可用值有 left|right|center
			 * @return {String}
			 */
			getAlign(): string;

			/**
			 * 获取提示文字
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} isValue 是否在属性值区域
			 * @param {ht.ui.PropertyView} propertyView 视图对象
			 * @return {String} 文字内容
			 */
			getToolTip(data?: ht.Data, isValue?: boolean, propertyView?: ht.ui.PropertyView): string;

			/**
			 * 获取列左侧内边距
			 * @return {Number} 左侧内边距
			 */
			getPaddingLeft(): number;

			/**
			 * 获取列右侧内边距
			 * @return {Number} 右侧内边距
			 */
			getPaddingRight(): number;

			/**
			 * 获取值类型，值类型用于提示组件提供合适的 renderer 渲染
			 * null：默认类型，显示为文本方式
			 * string：字符串类型，显示为文本方式
			 * boolean：布尔类型，显示为勾选框
			 * color：颜色类型，以填充背景色的方式显示
			 * int：整型类型，文本编辑器改变值时自动通过 parseInt 进行转换
			 * number：浮点数类型，文本编辑器改变值时自动通过 parseFloat 转换
			 * @return {String|null}
			 */
			getValueType(): string | null;

			/**
			 * 判断是否可编辑
			 * @return {Boolean} 是否可编辑
			 */
			isEditable(): boolean;

			/**
			 * 获取编辑类, 如 'ht.editor.StringEditor'
			 * @return {String|function} 编辑器类或类名
			 */
			getEditorClass(): string | Function;

			/**
			 * 获取文字颜色
			 * @return {color} 颜色值
			 */
			getColor(): string;

			/**
			 * 获取分类名
			 * @return {String} 分类名
			 */
			getCategoryName(): string;

			/**
			 * 设置属性类型，可选值如下：
			 * null: 默认类型，如 name 为 age，采用 getAge() 和 setAge(98) 的 get/set 或 is/set 方式存取
			 * style: 如 name 为 age，采用 getStyle('age') 和 setStyle('age', 98) 的方式存取
			 * field：如 name 为 age，采用 data.age 和 data.age = 98 的方式存取
			 * attr：如 name 为 age，采用 getAttr('age') 和 setAttr('age', 98) 的方式存取
			 * @param {String|null} accessType
			 */
			setAccessType(accessType: string | null): void;

			/**
			 * 设置文字的水平对齐方式，值为：left|right|center；为保持统一的视觉效果，请设置 ht.ui.PropertyView 的 nameAlign 和 valueAlign 属性，尽量避免为每个属性单独设置
			 * @param {String} align 对齐方式
			 */
			setAlign(align: string): void;

			/**
			 * 设置是否可编辑
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置值类型，值类型用于提示组件提供合适的 renderer 渲染
			 * null：默认类型，显示为文本方式
			 * string：字符串类型，显示为文本方式
			 * boolean：布尔类型，显示为勾选框
			 * color：颜色类型，以填充背景色的方式显示
			 * int：整型类型，文本编辑器改变值时自动通过 parseInt 进行转换
			 * number：浮点数类型，文本编辑器改变值时自动通过 parseFloat 转换
			 * @param {String|null} type 值类型
			 */
			setValueType(type: string | null): void;

			/**
			 * 设置编辑类, 如 'ht.editor.StringEditor'
			 * @param {String|function} editorClass 编辑器类或类名
			 */
			setEditorClass(editorClass: string | Function): void;

			/**
			 * 设置文字颜色
			 * @param {color} color 颜色值
			 */
			setColor(color: string): void;

			/**
			 * 设置分类名
			 * @param {String} name 分类名
			 */
			setCategoryName(name: string): void;

			/**
			 * 设置列左侧内边距；为保持统一的视觉效果，请设置 ht.ui.PropertyView 的 cellPaddingLeft 属性，尽量避免为每个属性单独设置
			 * @param {Number} paddingLeft 左侧内边距
			 */
			setPaddingLeft(paddingLeft: number): void;

			/**
			 * 设置列右侧内边距；为保持统一的视觉效果，请设置 ht.ui.PropertyView 的 cellPaddingRight 属性，尽量避免为每个属性单独设置
			 * @param {Number} paddingRight 右侧内边距
			 */
			setPaddingRight(paddingRight: number): void;
		}

		/**
		 * 枚举类型的属性元素，对枚举数据提供渲染和编辑功能
		 * @constructor
		 * @extends {ht.ui.Property}
		 * @example
		 * var property = new ht.ui.EnumProperty();
		 * property.setDatas([
		 *      {
		 *          icon: 'node_icon',
		 *          id: 0,
		 *          label: 'Female'
		 *      },
		 *      {
		 *          icon: 'shape_icon',
		 *          id: 1,
		 *          label: 'Male
		 *      }
		 * ]);
		 * 
		 * propertyModel.add(property);
		 */
		export class EnumProperty extends Property {
			/**
			 * 设置枚举数据
			 * @param {Array} datas 枚举数组
			 */
			setDatas(datas: Array<any>): void;

			/**
			 * 获取枚举数组
			 * @return {Array} 枚举数据
			 */
			getDatas(): Array<any>;

			/**
			 * 设置编辑时的下拉框是否是只读的
			 * @param {Boolean} readOnly 只读
			 */
			setReadOnly(readOnly: boolean): void;

			/**
			 * 获取编辑时的下拉框是否是只读的
			 * @return {Boolean} 只读
			 */
			isReadOnly(): boolean;

			/**
			 * 设置下拉模板属性配置表
			 * @param {Object} config 属性配置表
			 * column.setDropDownConfig({
			 * 	'width': 100, // 下拉框宽度
			 * 	'height': 100, // 下拉框高度
			 * 	'dropDownView.background': 'red' // dropDownView.xxx 用来设置下拉组件的属性
			 * });
			 * @param config 
			 */
			setDropDownConfig(config: object): void;

			/**
			 * 获取下拉模板属性配置表
			 * @return {Object} 属性配置表
			 */
			getDropDownConfig(): object;

			/**
			 * 获取数据对象中的 id 属性名
			 * @return {String} 属性名
			 */
			getValueField(): string;

			/**
			 * 设置数据对象中的 id 属性名
			 * @param {String} valueField 属性名
			 */
			setValueField(valueField: string): void;

			/**
			 * 获取数据对象中用于显示的属性，默认为 label
			 * @return {String} 属性名
			 */
			getDisplayField(): string;

			/**
			 * 设置数据对象中用于显示的属性
			 * @param {String} displayField 属性名，默认为 label
			 */
			setDisplayField(displayField: string): void;

			/**
			 * 获取数据对象中的图标属性名，默认为 icon
			 * @return {String} 属性名
			 */
			getIconField(): string;

			/**
			 * 设置数据对象中的图标属性名
			 * @param {String} iconField 属性名，默认为 icon
			 */
			setIconField(iconField: string): void;
		}

		/**
		 * 交互器基类，处理交互应该从此类继承
		 * @param {ht.ui.View} component 组件对象
		 * @constructor
		 */
		export class Interactor {
			constructor(component: ht.ui.View);

			/**
			 * 返回组件的交互 DOM 对象，一般无需处理此函数
			 * @return {HTMLElement} DOM 对象
			 */
			getView(): HTMLElement;

			/**
			 * 获取交互器绑定的组件对象
			 * @return {ht.ui.View} 组件对象
			 */
			getComponent(): ht.ui.View;
		}

		/**
		 * UI 序列化和反序列化器
		 * @constructor
		 * @example
		 * var serializer = new ht.ui.UIJSONSerializer();
		 * var json = serializer.serialize(borderLayout); // 序列化 borderLayout
		 * 
		 * var newBorderLayout = serializer.deserialize(json); // 反序列化 json，得到新的 borderLayout
		 */
		export class UIJSONSerializer {
			/**
			 * 序列化组件
			 * @param {ht.ui.View} view 要序列化的组件
			 * @param {space} [space] 分隔符，同 JSON.stringify 函数中的 space 参数
			 * @return {String} json 字符串
			 */
			serialize(view: ht.ui.View, space?: number | string): string;

			/**
			 * 序列化组件，返回值为 Object 类型
			 * @param {ht.ui.View} view 要序列化的组件
			 * @return {Object} json 对象
			 */
			toJSON(view: ht.ui.View): object;

			/**
			 * 是否是引用类型；序列化某个类实例时，通过此函数判断是否是引用类型，如果是引用类型将其序列化结果放置到引用块中，可重写自定义
			 * @param {Object} value 属性值
			 * @param {String} name 属性名
			 * @param {Object} instance 属性所属的类实例
			 * @return {Boolean} 是否是引用类型
			 */
			isRef(value: any, name: string, instance: object): boolean;

			/**
			 * 序列化属性值，可重写自定义
			 * @param {Object} value 属性值
			 * @param {String} name 属性名
			 * @param {Object} instance 属性所属的类实例
			 * @return {Object} 序列化后的属性值
			 */
			serializeProperty(value: any, name: string, instance: object): any;

			/**
			 * 反序列化组件
			 * @param {String|Object} json json 数据或对象
			 * @param {Boolean} setDataId DataModel 中数据是否保留原始 id
			 * @return {ht.ui.View} 反序列化后得到的组件
			 */
			deserialize(json: string | object, setDataId?: boolean): ht.ui.View;

			/**
			 * 反序列化属性值，可重写自定义
			 * @param {String} json 属性值 json
			 * @param {String} name 属性名
			 * @param {Object} instance 属性所属的类实例
			 * @return {Object} 反序列化后的属性值
			 */
			deserializeProperty(json: string, name: string, instance: object): any;
		}

		/**
		 * 表单处理工具类；可快速将容器中的表单组件的名称和值组装为 JSON 数据，也支持通过修改 JSON 将值反填回组件中；
		 * 此工具还支持 JSON 整体变化事件和 JSON 中单条数据变化事件
		 * @param {ht.ui.ViewGroup} viewGroup 容器对象
		 * @constructor
		 */
		export class Form {
			constructor(viewGroup: ht.ui.ViewGroup);

			/**
			 * 增加数据变化监听器
			 * @param {Function} listener 监听器函数
			 * @param {Object} [scope] 监听器函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除数据变化监听器
			 * @param {Function} listener 监听器函数
			 * @param {Object} [scope] 监听器函数域
			 */
			removeChangeListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 设置容器对象；递归遍历此容器对象并获取表单组件，为表单组件增加属性变化监听器以及时更新 JSON
			 * @param {ht.ui.ViewGroup} viewGroup 容器对象
			 */
			setViewGroup(viewGroup: ht.ui.ViewGroup): void;

			/**
			 * 获取容器对象
			 * @return {ht.ui.ViewGroup} 容器对象
			 */
			getViewGroup(): ht.ui.ViewGroup;

			/**
			 * 获取由表单组件的名称和值组装成的 JSON 数据
			 * @return {Object} JSON 对象
			 */
			getJSON(): object;

			/**
			 * 设置 JSON 数据，同步更新容器中的表单组件
			 * @param {Object} json JSON 对象
			 */
			setJSON(json: object): void;

			/**
			 * 根据表单组件的名称获取对应的数据值
			 * @param {String} name 表单组件的 formDataName
			 * @return {Object} 值
			 */
			getItem(name: string): any;

			/**
			 * 根据名称获取对应的表单组件
			 * @param {String} name 表单组件的 formDataName
			 * @return {ht.ui.View|Array} 组件
			 */
			getFormView(name: string): ht.ui.View | Array<ht.ui.View>;

			/**
			 * 获取 表单组件名称-表单组件 映射表
			 * @return {Object} 组件
			 */
			getFormViewMap(): object;

			/**
			 * 获取所有的表单组件名称
			 * @return {Array}
			 */
			getFormDataNames(): Array<string>;

			/**
			 * 设置 JSON 数据中表单组件的名称对应的值，这会同步修改组件的值
			 * @param {String} name 表单组件的 formDataName
			 * @param {Object} value 值
			 */
			setItem(name: string, value: any): void;

			/**
			 * 获取是否禁用了 formDataName 重复检测
			 * @return {Boolean} 是否禁用
			 */
			isFormDataNameWarnDisabled(): boolean;

			/**
			 * 设置是否禁用 formDataName 重复检测，默认为 flase; 
			 * 除 ToggleButton、CheckBox、RadioButton 之外其它组件的 formDataName 属性如果重复，浏览器会在控制台打印警告，
			 * 如果要关闭警告，请调用此 API 并将参数设为 true
			 * @param {Boolean} disabled 是否禁用
			 */
			setFormDataNameWarnDisabled(disabled: boolean): void;
		}

		/**
		 * ComboBox 组件的下拉模版接口
		 * @constructor
		 */
		export class DropDownTemplate {
			/**
			 * 获取下拉模版组件的宽度，首先取 width 属性(通过 comboBox.setDropDownConfig 配置)，如果为空则取组件的 preferredSize.width，同时会确保返回值不会大于组件的 maxSize.width
			 * 可重写自定义
			 * @return {Number} 组件宽度
			 */
			getWidth(): number;

			/**
			 * 获取下拉模版组件的高度，首先取 height 属性(通过 comboBox.setDropDownConfig 配置)，如果为空则取组件的 preferredSize.height，同时会确保返回值不会大于组件的 maxSize.height
			 * 可重写自定义
			 * @return {Number} 组件高度
			 */
			getHeight(): number;

			/**
			 * 初始化下拉组件；此函数只回调一次(初始化)，后续获取下拉组件应该调用 getDropDownView
			 * @param {ht.ui.ComboBox} master 当前 comboBox
			 * @param {Array} datas 数据列表
			 * @param {Object} value 当前值
			 * @return {ht.ui.View} 组件实例
			 */
			initDropDownView(master: ht.ui.ComboBox, datas: Array<any>, value: any): ht.ui.View;

			/**
			 * 获取下拉组件
			 * @return {ht.ui.View} 组件实例
			 */
			getDropDownView(): ht.ui.View;

			/**
			 * 获取下拉组件的值；如果通过 stop 函数关闭下拉组件，此函数会被调用，返回值被当作 ComboBox 的值
			 * @return {Object} 值
			 */
			getDropDownValue(): any;

			/**
			 * 关闭下拉组件；在 initDropDownView 函数中创建组件时可以监听相应事件(如文本框敲击回车)调用此函数关闭下拉组件
			 * 调用这个函数关闭下拉组件会使下拉组件的值同步到 ComboBox 中
			 */
			stop(): void;

			/**
			 * 关闭下拉组件；在 initDropDownView 函数中创建组件时可以监听相应事件(如文本框敲击回车)调用此函数关闭下拉组件
			 * 调用这个函数关闭下拉组件时 getDropDownValue 不会被回调，因此下拉组件的值会被丢弃
			 */
			cancel(): void;

			/**
			 * 下拉组件打开之前的回调函数
			 * @param {Object} value ComboBox 的值
			 */
			beforeOpen(value: any): void;

			/**
			 * 下拉组件打开之后的回调函数
			 * @param {Object} value ComboBox 的值
			 */
			afterOpen(value: any): void;

			/**
			 * 下拉组件关闭之前的回调函数
			 */
			beforeClose(): void;

			/**
			 * 下拉组件关闭之后的回调函数
			 */
			afterClose(): void;

			/**
			 * 是否启用输入过滤
			 * @return {Boolean}
			 */
			isFilterEnabled(): boolean;

			/**
			 * 设置是否启用输入过滤
			 * @param {Boolean} enabled
			 */
			setFilterEnabled(enabled: boolean): void;

			/**
			 * 获取过滤函数
			 * @return {Function}
			 */
			getFilterFunc(): (data: ht.Data) => boolean;

			/**
			 * 设置过滤函数
			 * @param {Function} func 函数格式为：function(data) { return true|false }
			 */
			setFilterFunc(func: (data: ht.Data) => boolean): void;
		}

		/**
		 * ComboBox 弹出的列表类，从 ht.ui.ListView 继承
		 * 此类名用于在外部定义 ComboBox 弹出列表的样式，一般无需直接使用此类
		 * @constructor
		 * @extends {ht.ui.ListView}
		 */
		export class PopupList extends ListView {
			/**
			 * 设置可选中过滤器
			 * @param {Function} func 过滤器函数
			 */
			setSelectableFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 获取可选中过滤器
			 * @return {Function} 过滤器函数
			 */
			getSelectableFunc(): (data: ht.Data) => boolean;
		}

		/**
		 * 所有视图组件的基类，所有可视化组件都必须从此类继承；
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 */
		export class View {
			constructor(properties?: object);

			/**
			 * 获取交互器类名数组
			 * @return {Array} 交互器类名数组
			 */
			getInteractorClasses(): Array<string>;

			/**
			 * 获取工具提示文本内容
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(event?: any): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;

			/**
			 * 初始化组件的 DOM 结构
			 * @param {Boolean} [canvas] 是否创建一个私有的 canvas 用来绘制私有内容，一般情况下在默认的 canvas 中绘制就可以，不需要此参数
			 */
			initView(canvas?: boolean): void;

			/**
			 * 将组件从页面的 DOM 树中删除；如果要删除通过 addToDOM 添加到页面的组件，应使用此函数，以免内存泄漏
			 */
			removeFromDOM(): void;

			/**
			 * 将组件加到页面的 DOM 树中；如果没有任何参数，或者只指定第一个参数并且第一个参数为 window，则组件会填满整个浏览器窗口，
			 * 并且浏览器窗口大小变化时也会自动刷新组件
			 * @param {HTMLElement} [dom] 指定组件的父亲 DOM，如果为空，则加到 body 中
			 * @param {Object} [rect] 组件的范围，格式为 {x: x, y: y, width: width, height: height}；如果为空，则填满父亲 DOM
			 */
			addToDOM(dom?: HTMLElement, rect?: { x?: number, y?: number, width?: number, height?: number }): void;

			/**
			 * 判断鼠标事件是否发生在组件自身上，例如容器的 div 上监听到一个原生的鼠标点击事件，此事件可能来自容器，也可能来自子组件的冒泡传播；
			 * 如果自定义组件，并且改变了组件的 DOM 结构，需要重写此函数
			 * @param {Event} event 事件对象
			 * @return {Boolean} 事件是否发生在自身 DOM 上
			 */
			isSelfViewEvent(event: object): boolean;

			/**
			 * 判断属性是否是样式属性
			 * @param  {String}  property 属性名
			 * @return {Boolean} 是否是样式属性
			 */
			isStyleProperty(property: string): boolean;

			/**
			 * 追加样式属性，将参数属性加入到样式属性列表中
			 * @param {String }property 属性名
			 */
			addStyleProperty(property: string): void;

			/**
			 * 删除样式属性，将参数属性从样式属性列表中移除
			 * @param {String} property 属性名
			 */
			removeStyleProperty(property: string): void;

			/**
			 * 计算 preferredSize，preferredSize 表示组件自身最合适的尺寸，布局器布局时会考虑此尺寸；
			 * 如果自定义组件一般需要重写此函数
			 * @return {Object} preferredSize
			 */
			figurePreferredSize(): {
				width: number,
				height: number
			};

			/**
			 * 获取 preferredSize，preferredSize 表示组件自身最合适的尺寸，布局器布局时会考虑此尺寸；
			 * 如果用户没有设置，则调用 figurePreferredSize 计算
			 * @return {Object} preferredSize
			 */
			getPreferredSize(): {
				width: number,
				height: number
			};

			/**
			 * 获取弹框组件
			 * @return {ht.ui.Popover} 弹框组件
			 */
			getPopover(): ht.ui.Popover;

			/**
			 * 获取弹框组件的弹出位置
			 * @return {Array} 弹出位置
			 */
			getPopoverPlacements(): Array<string>;

			/**
			 * 获取弹框触发器
			 * @return {String} 弹框触发器，值为：click|hover
			 */
			getPopoverTrigger(): string;

			/**
			 * 判断 preferredSize 是否被设置(如果为 true, 组件不再调用 figurePreferredSize 自动计算)
			 * @return {Boolean} preferredSize 是否被设置
			 */
			isPreferredSizeSet(): boolean;

			/**
			 * 计算 minSize，minSize 表示组件的最小尺寸，布局器布局时会考虑此尺寸；
			 * @return {Object} minSize
			 */
			figureMinSize(): {
				width: number,
				height: number
			};

			/**
			 * 获取 minSize，minSize 表示组件的最小尺寸；
			 * 如果用户没有设置，则调用 figureMinSize 计算
			 * @return {Object} minSize
			 */
			getMinSize(): {
				width: number,
				height: number
			};

			/**
			 * 判断 minSize 是否被设置(如果为 true, 组件不再调用 figureMinSize 自动计算)
			 * @return {Boolean} minSize 是否被设置
			 */
			isMinSizeSet(): boolean;

			/**
			 * 计算 maxSize，maxSize 表示组件的最大尺寸，布局器布局时会考虑此尺寸；
			 * @return {Object} maxSize
			 */
			figureMaxSize(): {
				width: number,
				height: number
			};

			/**
			 * 获取 maxSize，maxSize 表示组件自身最合适的尺寸；
			 * 如果用户没有设置，则调用 figureMaxSize 计算
			 * @return {Object} maxSize
			 */
			getMaxSize(): {
				width: number,
				height: number
			};

			/**
			 * 判断 maxSize 是否被设置(如果为 true, 组件不再调用 figureMaxSize 自动计算)
			 * @return {Boolean} maxSize 是否被设置
			 */
			isMaxSizeSet(): boolean;

			/**
			 * 获取样式属性映射表，格式为：{'padding': true, 'border': true ...}
			 * @return {Object} 样式属性映射表
			 */
			getStyleProperties(): object;

			/**
			 * 获取 DOM 属性映射表，格式为：{'width': true ...}；这些属性发生变化才会更新 DOM 结构，否则只需要绘制内容即可
			 * @return {Object} DOM 属性映射表
			 */
			getDOMProperties(): object;

			/**
			 * 获取 preferredSize 属性映射表，格式为：{'border': true ...}；这些属性变化会重新计算 preferredSize
			 * @return {Object} preferredSize 属性映射表
			 */
			getPreferredSizeProperties(): object;

			/**
			 * 获取 minSize 属性映射表，格式为：{'border': true ...}；这些属性变化会重新计算 minSize
			 * @return {Object} minSize 属性映射表
			 */
			getMinSizeProperties(): object;

			/**
			 * 获取 maxSize 属性映射表，格式为：{'border': true ...}；这些属性变化会重新计算 maxSize
			 * @return {Object} maxSize 属性映射表
			 */
			getMaxSizeProperties(): object;

			/**
			 * 获取组件最根层的 div
			 * @return {HTMLElement} 组件 div
			 */
			getView(): HTMLElement;

			/**
			 * 获取绑定的右键菜单
			 * @return {ht.ui.ContextMenu} 右键菜单
			 */
			getContextMenu(): ht.ui.ContextMenu;

			/**
			 * 获取内容 div；对于普通组件，contentDiv 里放置了 canvas 画布；对于容器组件，contentDiv 里除了画布，还有所有的子组件
			 * @return {HTMLElement} 内容 div
			 */
			getContentDiv(): HTMLElement;

			/**
			 * 获取根 Canvas，这个 Canvas 用来绘制背景、边框、内容等
			 * @return {HTMLCanvasElement} Canvas DOM 对象
			 */
			getRootCanvas(): HTMLCanvasElement;

			/**
			 * 获取内容宽度，即组件宽度减去边框宽度和左右内边距宽度
			 * @return {Number} 内容宽度
			 */
			getContentWidth(): number;

			/**
			 * 获取内容高度，即组件高度减去边框高度和上下内边距高度
			 * @return {Number} 内容高度
			 */
			getContentHeight(): number;

			/**
			 * 获取内容左侧距离，即左侧边框宽度加左侧内边距宽度
			 * @return {Number} 内容左侧距离
			 */
			getContentLeft(): number;

			/**
			 * 获取内容右侧距离，即右侧边框宽度加右侧内边距宽度
			 * @return {Number} 内容右侧距离
			 */
			getContentRight(): number;

			/**
			 * 获取内容顶部距离，即顶部边框高度加顶部内边距高度
			 * @return {Number} 内容顶部距离
			 */
			getContentTop(): number;

			/**
			 * 获取内容底部距离，即底部边框高度加底部内边距高度
			 * @return {Number} 内容底部距离
			 */
			getContentBottom(): number;

			/**
			 * 取组件的某个属性的原始值；
			 * 不要直接去取私有变量，例如 padding，不要直接取 _padding 私有变量，而是应该使用此函数取值；
			 * 此函数取值顺序：
			 *   先取 _padding 私有变量
			 *   如果为 undefind，再去取样式表中取值
			 *   如果为 undefied，再取 __padding 私有变量
			 * 
			 * @param {String} name 属性名
			 * @return {Object} 属性值
			 * @example
			 * // 这段代码演示了覆盖 getPadding 函数，先取出旧的 padding，再 +2 并返回
			 * button.getPadding = function() {
			 * 	var oldPadding = this.getPropertyValue('padding');
			 * 	oldPadding += 2;
			 * 	return oldPadding;
			 * }
			 */
			getPropertyValue(name: string): any;

			/**
			 * 获取唯一标识，根据标识可快速查找到组件
			 * @return {Object} 唯一标识
			 */
			getId(): any;

			/**
			 * 获取组件的 x 坐标
			 * @return {Number} x 坐标
			 */
			getX(): number;

			/**
			 * 获取组件的 y 坐标
			 * @return {Number} y 坐标
			 */
			getY(): number;

			/**
			 * 获取组件的宽度
			 * @return {Number} 组件宽度
			 */
			getWidth(): number;

			/**
			 * 获取组件的高度
			 * @return {Number} 组件高度
			 */
			getHeight(): number;

			/**
			 * 获取组件的边框
			 * @return {ht.ui.border.Border} 组件边框
			 */
			getBorder(): ht.ui.border.Border;

			/**
			 * 获取组件边框的左侧宽度
			 * @return {Number} 组件边框左侧宽度
			 */
			getBorderLeft(): number;

			/**
			 * 获取组件边框的右侧宽度
			 * @return {Number} 组件边框右侧宽度
			 */
			getBorderRight(): number;

			/**
			 * 获取组件边框的顶部高度
			 * @return {Number} 组件边框顶部高度
			 */
			getBorderTop(): number;

			/**
			 * 获取组件边框的底部高度
			 * @return {Number} 组件边框底部高度
			 */
			getBorderBottom(): number;

			/**
			 * 获取 CSS 阴影值
			 * @return {String} 阴影值
			 */
			getBoxShadow(): string;

			/**
			 * 获取 CSS 边框圆角
			 * @return {Number|Array} 边框圆角
			 */
			getBorderRadius(): number | Array<number>;

			/**
			 * 获取组件的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getBackground(): string | object;

			/**
			 * 获取组件背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 组件背景
			 */
			getBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取鼠标样式(CSS 格式)
			 * @return {String} 鼠标样式
			 */
			getCursor(): string;

			/**
			 * 获取组件内边距，如果是数字，说明四边使用相同的内边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 * @return {Number|Array} 内边距
			 */
			getPadding(): number | Array<number>;

			/**
			 * 获取组件左侧内边距宽度
			 * @return {Number} 左侧内边距宽度
			 */
			getPaddingLeft(): number;

			/**
			 * 获取组件右侧内边距宽度
			 * @return {Number} 右侧内边距宽度
			 */
			getPaddingRight(): number;

			/**
			 * 获取组件顶部内边距高度
			 * @return {Number} 顶部内边距高度
			 */
			getPaddingTop(): number;

			/**
			 * 获取组件底部内边距高度
			 * @return {Number} 底部内边距高度
			 */
			getPaddingBottom(): number;

			/**
			 * 获取组件外边距，如果是数字，说明四边使用相同的外边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 * @return {Number|Array} 外边距
			 */
			getMargin(): number | Array<number>;

			/**
			 * 设置组件外边距，如果是数字，说明四边使用相同的外边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 * @param {Number|Array} margin 外边距；父容器布局时，会动态将此参数填充到 layoutParams 中(优先级低于 layoutParams，如果 layoutParams 参数中没有指定相应的 margin 才会从组件上取值)
			 */
			setMargin(margin: number | Array<number>): void;

			/**
			 * 获取组件左侧外边距宽度
			 * @return {Number} 左侧外边距宽度
			 */
			getMarignLeft(): number;

			/**
			 * 获取组件右侧外边距宽度
			 * @return {Number} 右侧外边距宽度
			 */
			getMarginRight(): number;

			/**
			 * 获取组件顶部外边距高度
			 * @return {Number} 顶部外边距高度
			 */
			getMarginTop(): number;

			/**
			 * 获取组件底部外边距高度
			 * @return {Number} 底部外边距高度
			 */
			getMarginBottom(): number;

			/**
			 * 组件是否可以获取焦点
			 * @return {Boolean} 是否可获取焦点
			 */
			isFocusable(): boolean;

			/**
			 * 判断组件获取或失去焦点时，是否重绘自身
			 * @return {Boolean} 是否重绘自身
			 */
			isRedrawOnFocus(): boolean;

			/**
			 * 组件是否被禁用
			 * @return {Boolean} 是否被禁用
			 */
			isDisabled(): boolean;

			/**
			 * 组件被禁用时，遮罩的背景；这个值被设置到遮罩 div 的 background 样式上，因此可以使用所有 CSS 支持的 background 类型
			 * @return {String} 遮罩背景
			 */
			getDisabledBackground(): string | object;

			/**
			 * 获取布局参数
			 * @param {String} [key] 布局参数中的 key
			 * @return {Object} 如果指定 key 参数返回布局参数中 key 对应的值，否则返回整个布局参数对象
			 */
			getLayoutParams(key?: string): any;

			/**
			 * 获取父容器
			 * @return {ht.ui.ViewGroup} 父容器
			 */
			getParent(): ht.ui.ViewGroup;

			/**
			 * 获取组件的堆叠顺序
			 * @return {Number} 堆叠顺序
			 */
			getZIndex(): number;

			/**
			 * 获取组件的样式名；如果有多个样式名，以空格分开，如：'header title'；注意此样式是指 HT 的样式，而非 CSS 样式
			 * @return {String} 样式名
			 */
			getStyle(): string;

			/**
			 * 获取样式属性对应的样式值
			 * @param {String} property 属性名
			 * @return {Object} 样式值
			 */
			getStyleValue(property: string): any;

			/**
			 * 获取组件匹配到的样式
			 * @return {Object}
			 */
			getMatchedStyles(): object;

			/**
			 * 判断焦点是否在组件上
			 * @return {Boolean} 焦点是否在组件上
			 */
			hasFocus(): boolean;

			/**
			 * 判断组件是否有私有 canvas
			 * @return {Boolean} 组件是否有私有 canvas
			 */
			hasContentCanvas(): boolean;

			/**
			 * 请求获取焦点
			 */
			requestFocus(): void;

			/**
			 * 使组件无效化
			 * @param {Boolean} [forceLayoutChildren] 是否强制刷新子组件(即使子组件没有无效标记)
			 */
			iv(forceLayoutChildren?: boolean): void;

			/**
			 * 设置所有的重绘标记包括重绘 canvas 标记、重绘 border 标记和重新布局 DOM 标记 并调用 iv
			 * @param {Boolean} [forceLayoutChildren] 是否强制刷新子组件(即使子组件没有无效标记)
			 */
			redraw(forceLayoutChildren?: boolean): void;

			/**
			 * 设置重新布局 DOM 标记并调用 invalidate, 组件下次刷新时会强制更新 DOM
			 */
			invalidateDOM(): void;

			/**
			 * 使组件无效化
			 * @param {Boolean} [forceLayoutChildren] 是否强制刷新子组件(即使子组件没有无效标记)
			 */
			invalidate(forceLayoutChildren?: boolean): void;

			/**
			 * 判断组件是否在 DOM 树中
			 * @return {Boolean} 组件是否在 DOM 树中
			 */
			isInDOM(): boolean;

			/**
			 * 判断组件是否可见
			 * @return {Boolean} 组件是否可见
			 */
			isVisible(): boolean;

			/**
			 * 绘制背景
			 * @param {ht.ui.drawable.Drawable} background 背景 Drawable
			 * @param {Number} [x] 起点 x 坐标
			 * @param {Number} [y] 起点 y 坐标
			 * @param {Number} [width] 宽度
			 * @param {Number} [height] 高度
			 * @param {HTMLElement} [dom] 指定绘制的目标 DOM
			 */
			drawBackground(background?: ht.ui.drawable.Drawable, x?: number, y?: number, width?: number, height?: number, dom?: HTMLElement): void;

			/**
			 * 绘制边框
			 * @param {ht.ui.border.Border} border 边框对象
			 * @param {Number} [x] 起点 x 坐标
			 * @param {Number} [y] 起点 y 坐标
			 * @param {Number} [width] 宽度
			 * @param {Number} [height] 高度
			 * @param {HTMLElement} [dom] 指定绘制的目标 DOM
			 */
			drawBorder(border?: ht.ui.border.Border, x?: number, y?: number, width?: number, height?: number, dom?: HTMLElement): void;

			/**
			 * 卸载边框；只有 CSS 类型的边框才需要此函数
			 * @param {ht.ui.border.Border} border 边框对象
			 * @param {Number} [x] 起点 x 坐标
			 * @param {Number} [y] 起点 y 坐标
			 * @param {Number} [width] 宽度
			 * @param {Number} [height] 高度
			 * @param {HTMLElement} [dom] 指定绘制的目标 DOM
			 */
			tearDownBorder(border?: ht.ui.border.Border, x?: number, y?: number, width?: number, height?: number, dom?: HTMLElement): void;

			/**
			 * 获取默认的 canvas 画布的画笔对象，或者获取参数 DOM 对象的画笔；
			 * 此函数在绘制背景、边框和自定义组件的情况下经常使用
			 * @param {HTMLElement} [dom] 指定目标 DOM，通常是个 canvas 类型的 DOM 对象
			 * @return {CanvasRenderingContext2D} 画笔对象
			 */
			getRootContext(dom?: HTMLElement): CanvasRenderingContext2D;

			/**
			 * 重新调整组件的 DOM 结构布局，设置坐标、宽高以及内边距等
			 * @param {Number} x 组件的 x 坐标
			 * @param {Number} y 组件的 y 坐标
			 * @param {Number} width 组件宽度
			 * @param {Number} height 组件高度
			 */
			layoutDOM(x: number, y?: number, width?: number, height?: number): void;

			/**
			 * 重绘组件；此函数负责重新布局组件 DOM、设置层叠关系、加载需要的图片资源、派发 validate 事件等
			 * 如果自定义组件，不要重写此函数，而是重写 validateImpl 函数
			 */
			validate(): void;

			/**
			 * 绘制组件边框、背景及调用 validateImpl；此函数在 validate 中被调用
			 */
			processValidate(): void;

			/**
			 * 绘制组件内容；如果自定义组件，一般要重写此函数，通过 getRootContext() 获取画笔然后绘制
			 * @param {Number} x 内容范围的 x 坐标
			 * @param {Number} y 内容范围的 y 坐标
			 * @param {Number} width 内容范围宽度
			 * @param {Number} height 内容范围高度
			 */
			validateImpl(x?: number, y?: number, width?: number, height?: number): void;

			/**
			 * 增加 View 事件监听器，如 invalidate(无效事件)、beginValidate 等事件
			 * @param {Function} listener 监听器函数
			 * @param {Object} [scope] 监听器函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addViewListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除 View 事件监听器
			 * @param {Function} listener 监听器函数
			 * @param {Object} [scope] 监听器函数域
			 */
			removeViewListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 派发 View 事件
			 * @param {Object|String} event 事件对象；如果是字符串，表示事件类型，函数内自动组装一个事件对象并派发示例：view.fireViewEvent('myevent') 等同于 view.fireViewEvent({kind: 'myevent'})
			 */
			fireViewEvent(event: {
				kind: string,
				[propName: string]: any;
			} | string): void;

			/**
			 * 派发属性变化事件，firePropertyChange 的缩写
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 增加属性事件变化监听函数
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 增加属性事件变化监听函数，addPropertyChangeListener 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除属性事件变化监听器
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 删除属性事件变化监听器，removePropertyChangeListener 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			ump(listener: (event: object) => void, scope?: object): void;

			/**
			 * 获取内容坐标点；此坐标与内边距和边框无关，是从内容区域左上角开始计算
			 * @param  {Event} event 交互事件对象(如鼠标事件对象)
			 * @return {Object} 内容坐标点，包含 x、y 坐标
			 */
			getContentPoint(event: object): {
				x: number,
				y: number
			};

			/**
			 * 获取组件坐标点；从组件的左上角开始计算
			 * @param  {Event} event 交互事件对象(如鼠标事件对象)
			 * @return {Object} 组件坐标点，包含 x、y 坐标
			 */
			getViewPoint(event: object): {
				x: number,
				y: number
			};

			/**
			 * 设置错误信息
			 * @param {String} message 错误信息
			 * @param {Object} params ErrorMessagePopover 组件的属性配置，如 { placements: ['top'] } 将错误提示显示在上方
			 * @return {ht.ui.ErrorMessagePopover} 错误提示组件
			 */
			setErrorMessage(message: string, params: object): ht.ui.Popover;

			/**
			 * 获取错误信息
			 * @return {String} 错误信息
			 */
			getErrorMessage(): string;

			/**
			 * 设置唯一标识，根据标识可快速查找到组件
			 * @param {String|Number} id 唯一标识
			 */
			setId(id: string | number): void;

			/**
			 * 设置组件的 x 坐标
			 * @param {Number} x x 坐标
			 */
			setX(x: number): void;

			/**
			 * 设置组件的 y 坐标
			 * @param {Number} y y 坐标
			 */
			setY(y: number): void;

			/**
			 * 设置组件的宽度
			 * @param {Number} width 组件宽度
			 */
			setWidth(width: number): void;

			/**
			 * 设置组件的高度
			 * @param {Number} height 组件高度
			 */
			setHeight(height: number): void;

			/**
			 * 设置 CSS 阴影值
			 * @param {String} boxShadow 阴影值
			 */
			setBoxShadow(boxShadow: string): void;

			/**
			 * 设置 CSS 边框圆角
			 * @param {Number|Array} radius 边框圆角；如果是数组，则表示[左上角圆角、右上角圆角、右下角圆角、左下角圆角]
			 */
			setBorderRadius(radius: number | Array<number>): void;

			/**
			 * 设置组件的边框
			 * @param {ht.ui.border.Border} border 组件边框
			 */
			setBorder(border: ht.ui.border.Border): void;

			/**
			 * 设置组件的背景，可以是颜色或者图片等；此值最终会被转换为 Drawable 对象
			 * @param {Object} background 颜色值、图片名、图片路径、矢量对象等
			 * @param background 
			 */
			setBackground(background: string | object): void;

			/**
			 * 设置组件的背景 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 background 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置绑定的右键菜单
			 * @param {ht.ui.ContextMenu} contextMenu 右键菜单
			 */
			setContextMenu(contextMenu: ht.ui.ContextMenu): void;

			/**
			 * 设置鼠标样式(CSS 格式)
			 * @param {String} cursor 鼠标样式
			 */
			setCursor(cursor: string): void;

			/**
			 * 设置组件内边距，如果是数字，说明四边使用相同的内边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 * @param {Number|Array} padding 内边距
			 */
			setPadding(padding: number | Array<Number>): void;

			/**
			 * 设置弹框组件
			 * @param {ht.ui.Popover|String} popover 弹框组件，如果参数是字符串，则用这段文本作为弹框内容(内部自动创建 Popover 和 HtmlView 组件)
			 * @param {String} [trigger] 触发器，值为：click|hover
			 */
			setPopover(popover: ht.ui.Popover | string, trigger?: string): void;

			/**
			 * 设置弹框组件的弹出位置
			 * @param {Array} placements 位置数组
			 */
			setPopoverPlacements(placements: Array<string>): void;

			/**
			 * 设置弹框触发器
			 * @param {String} trigger 弹框触发器，值为：click|hover
			 */
			setPopoverTrigger(trigger: string): void;

			/**
			 * 显示弹框组件
			 */
			showPopover(): void;

			/**
			 * 隐藏弹框组件
			 */
			hidePopover(): void;

			/**
			 * 设置组件是否可以获取焦点
			 * @param {Boolean} focusable 是否可获取焦点
			 */
			setFocusable(focusable: boolean): void;

			/**
			 * 设置组件获取或失去焦点时，是否重绘自身
			 * @param {Boolean} redrawOnFocus 是否重绘自身
			 */
			setRedrawOnFocus(redrawOnFocus: boolean): void;

			/**
			 * 设置组件是否被禁用
			 * @param {Boolean|String} disabled 是否被禁用；如果为字符串，组件除了被禁用，disabledDiv 还会被设置相应的 CSS 样式名
			 */
			setDisabled(disabled: boolean | string): void;

			/**
			 * 设置组件被禁用时，遮罩的背景；这个值被设置到遮罩 div 的 background 样式上，因此可以使用所有 CSS 支持的 background 类型
			 * @param {String} background 遮罩背景
			 * @example
			 * // 设置一个居中的 gif 图片 作为背景
			 * view.setDisabledBackground('url(a.gif) no-repeat 50% 50%');
			 */
			setDisabledBackground(background: string): void;

			/**
			 * 设置属性值并派发事件，自定义 set 函数内部应该调用此函数设值
			 * @param {String} name 属性名
			 * @param {Object} value 属性值
			 */
			setPropertyValue(name: string, value: any): void;

			/**
			 * 设置布局参数；这个函数有两种使用方式：
			 * 
			 *  view.setLayoutParams({ marginLeft: 20, marginRight: 20 }) 指定布局参数对象
			 *  view.setLayoutParams('marginLeft', 20) 传入两个参数设置布局参数对象中的属性
			 * </ul>
			 * @param {Object} layoutParams 布局参数对象或 key
			 * @param {Object} [value] 布局参数值
			 */
			setLayoutParams(layoutParams?: string | object, value?: any): void;

			/**
			 * 设置组件的堆叠顺序
			 * @param {Number} zIndex 堆叠顺序
			 */
			setZIndex(zIndex: number): void;

			/**
			 * 设置组件的样式名；如果有多个样式名，以空格分开，如：'header title'；注意此样式是指 HT 的样式，而非 CSS 样式
			 * @param {String} styleName 样式名
			 */
			setStyle(styleName: string): void;

			/**
			 * 设置 preferredSize，preferredSize 表示组件自身最合适的尺寸，布局器布局时会考虑此尺寸作为布局尺寸；
			 * 如果设置过 preferredSize，就不会再调用 figurePreferredSize 计算；
			 * 如果要清空设置过的 preferredSize，可以调用 setPreferredSize(undefined, undefined);
			 * @param {Number} width 首选宽度
			 * @param {Number} height 首选高度
			 */
			setPreferredSize(width: number, height: number): void;

			/**
			 * 计算 minSize，minSize 表示组件的最小尺寸，布局器布局时会考虑此尺寸，尽量不让组件的布局宽高小于此尺寸；
			 * 如果设置过 minSize，就不会再调用 figureMinSize 计算；
			 * 如果要清空设置过的 minSize，可以调用 setMinSize(undefined, undefined);
			 * @param {Number} width 最小宽度
			 * @param {Number} height 最小高度
			 */
			setMinSize(width: number, height: number): void;

			/**
			 * 计算 maxSize，maxSize 表示组件的最大尺寸，布局器布局时会考虑此尺寸，尽量不让组件的布局宽高大于此尺寸；
			 * 如果设置过 maxSize，就不会再调用 figureMaxSize 计算；
			 * 如果要清空设置过的 maxSize，可以调用 setMaxSize(undefined, undefined);
			 * @param {Number} width 最大宽度
			 * @param {Number} height 最大高度
			 */
			setMaxSize(width: number, height: number): void;

			/**
			 * 设置组件是否可见
			 * @param {Boolean} visible 组件是否可见
			 */
			setVisible(visible: boolean): void;

			/**
			 * 设置禁用组件样式，默认会将 disabedDiv 插入到组件内部
			 * @param {disabled} disabled 是否禁用
			 * @param {HTMLElement} disabledDiv 遮罩 div
			 */
			makeDisabled(disabled: boolean, disabledDiv: HTMLElement): void;

			/**
			 * 增加事件监听
			 * @param {String} name 属性名，p: 开头(如 p:value)，表示监听的是属性变化事件；d: 开头(如 d:mousedown) 表示监听原生 DOM 事件；其它情况当作 viewEvent 处理
			 * @param {Function} function 监听器函数
			 * @param {Object} scope 监听器函数域
			 * @param {Boolean} ahead 如果是 DOM 事件，表示 useCapture；否则表示是否将当前监听器插入到监听器列表开头
			 */
			on(name: string, listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 增加一次性事件监听(监听器执行一次，然后马上被删除)
			 * @param {String} name 属性名，p: 开头(如 p:value)，表示监听属性变化事件；d: 开头(如 d:mousedown) 表示监听原生 DOM 事件；其它情况当作 viewEvent 处理
			 * @param {Function} function 监听器函数
			 * @param {Object} scope 监听器函数域
			 * @param {Boolean} ahead 如果是 DOM 事件，表示 useCapture；否则表示是否将当前监听器插入到监听器列表开头
			 */
			onOnce(name: string, listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除事件监听
			 * @param {String} name 属性名，p: 开头(如 p:value)，表示监听属性变化事件；d: 开头(如 d:mousedown) 表示监听原生 DOM 事件；其它情况当作 viewEvent 处理
			 * @param {Function} function 监听器函数
			 * @param {Object} scope 监听器函数域
			 */
			off(name: string, listener: (event: object) => void, scope?: object): void;

			/**
			 * 批量设置组件属性
			 * @param {Object} properties 格式示范：{ background: 'red', border: new ht.ui.border.LineBorder(1, 'red'), padding: 20 }
			 */
			set(properties: object): void;

			/**
			 * 判断当前组件是否是参数容器的子孙组件
			 * @param {ht.ui.ViewGroup} viewGroup 容器
			 * @return {Boolean}
			 */
			isDescendantOf(viewGroup: ht.ui.ViewGroup): boolean;

			/**
			 * 设置缩放
			 * @param {Number} zoom 缩放值
			 */
			setZoom(zoom: number): void;

			/**
			 * 获取缩放值
			 * @return {Number} 缩放值
			 */
			getZoom(): number;

			/**
			 * 设置缩放锚点
			 * @param {Array} anchor 横向和纵向锚点数组，如右上角为：[1, 0]
			 */
			setZoomAnchor(anchor: Array<number>): void;

			/**
			 * 获取缩放锚点
			 * @return {Array} 锚点数组
			 */
			getZoomAnchor(): Array<number>;
		}

		/**
		 * 所有容器组件(又称布局器，如 HBoxLayout、VBoxLayout 等)的基类；
		 * 如果要自定义布局器，需要从此类继承，一般要重写 figurePreferredSize 和 validateImpl 函数，
		 * 前者负责计算容器的首选尺寸，后者对子组件做布局
		 * 此类是一个抽象类，不可直接使用
		 * 样式属性(不含从父类继承)：scrollBarColor, scrollBarSize, scrollBarTimeout, scrollBarMinLength, scrollBarActiveSize, scrollBarMode
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class ViewGroup extends View {
			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'|'hidden'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断容器是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断容器是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 设置水平和垂直滚动值
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'|'hidden'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 将子组件加到容器中
			 * @param {ht.ui.View} view 子组件
			 * @param {Object} [params] 布局参数；可通过 childView.setLayoutPrams({...}) 提前设置并省略此参数
			 * @param {Number} [index] 在子组件列表中的插入位置
			 */
			addView(view: ht.ui.View, params?: object, index?: number): void;

			/**
			 * 遍历子组件列表根据 id 查找匹配的子组件
			 * @param {String|Number} id 子组件 id
			 * @param {Boolean} recursive 是否递归查找
			 * @return {ht.ui.View} 匹配到的子组件
			 */
			findViewById(id: string | number, recursive: boolean): ht.ui.View;

			/**
			 * 将子组件从容器中删除
			 * @param {ht.ui.View} view 要删除的子组件
			 */
			removeView(view: ht.ui.View): void;

			/**
			 * 删除容器子组件列表中对应下标为 index 的子组件
			 * @param {Number} index 子组件下标
			 */
			removeViewAt(index: number): void;

			/**
			 * 布局器计算出子组件的宽度，传入此函数进行验证，确保其不会大于 maxSize.width 或小于 minSize.width；
			 * 返回值会被用于布局子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Number} width 验证之前的宽度
			 * @return {Number} 验证之后的宽度
			 */
			adjustChildWidth(child: ht.ui.View, width: number): number;

			/**
			 * 布局器计算出子组件的高度，传入此函数进行验证，确保其不会大于 maxSize.height 或小于 minSize.height
			 * 返回值会被用于布局子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Number} height 验证之前的高度
			 * @return {Number} 验证之后的高度
			 */
			adjustChildHeight(child: ht.ui.View, height: number): number;

			/**
			 * 删除所有子组件
			 */
			clear(): void;

			/**
			 * 获取子组件列表
			 * @return {ht.List} 子组件列表
			 */
			getChildren(): ht.List;

			/**
			 * 获取可见的子组件列表
			 * @return {ht.List} 可见的子组件列表
			 */
			getVisibleChildren(): ht.List;

			/**
			 * 获取鼠标事件下的子组件
			 * @param {Event|Point} 事件对象或逻辑坐标点
			 * @return {ht.ui.View} 子组件
			 */
			getChildAt(event: MouseEvent | TouchEvent | {
				x: number,
				y: number,
				[propName: string]: any
			}): ht.ui.View;

			/**
			 * 获取子组件的 layoutParams
			 * @param {ht.ui.View} 子组件
			 * @return {Object} layoutParams
			 */
			getChildLayoutParams(child: ht.ui.View): object;

			/**
			 * 布局子组件，设置组件的 x、y 坐标以及宽高并调用子组件的 validate；
			 * 如果自定义布局器，一般需要在 validateImpl 函数中调用此函数对子组件进行布局
			 * @param {ht.ui.View} child 要布局的子组件
			 * @param {Number} x 组件的 x 坐标
			 * @param {Number} y 组件的 y 坐标
			 * @param {Number} width 组件的宽度
			 * @param {Number} height 组件的高度
			 */
			layoutChild(child: ht.ui.View, x: number, y: number, width: number, height: number): void;

			/**
			 * 更新滚动条；如果布局器需要滚动条，应该在 validateImpl 函数的末尾调用此函数更新滚动条
			 * @param  {Number} width 组件布局宽度
			 * @param  {Number} height 组件布局高度
			 * @param  {Number} scrollWidth 组件内容宽度
			 * @param  {Number} scrollHeight 组件内容高度
			 */
			updateScrollBar(width: number, height: number, scrollWidth: number, scrollHeight: number): void;
		}

		/**
		 * 此布局器将子组件放置在同一水平行中；
		 * 样式属性(不含从父类继承)：align, vAlign, equalMode, gap
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，布局器中放了两个按钮，第一个按钮的宽度根据自身内容决定，第二个按钮的宽度填满容器剩余的宽度
		 * var btn1 = new ht.ui.Button();
		 * btn1.setText('button1');
		 * var btn2 = new ht.ui.Button();
		 * btn2.setText('button2');
		 * var hBox = new ht.ui.HBoxLayout();
		 * hBox.addView(btn1);
		 * // 第二个按钮填满容器的剩余宽度
		 * hBox.addView(btn2, {width: 'match_parent'});
		 */
		export class HBoxLayout extends ViewGroup {
			/**
			 * 获取子组件相对容器的对齐方式
			 * @return {String} 对齐方式：'left'|'center'|'right'
			 */
			getAlign(): string;

			/**
			 * 获取平分间距模式
			 * @return {String} 平分间距模式：'space-between'|'space-around'|'space-evenly'
			 */
			getEqualMode(): string;

			/**
			 * 获取子组件之间的间距
			 * @return {Number} 距离值
			 */
			getGap(): number;

			/**
			 * 设置子组件相对容器的对齐方式
			 * @param  {String} align 对齐方式，可选值有：'left'|'center'|'right'
			 */
			setAlign(align: string): void;

			/**
			 * 设置平分间距模式；在这种模式下，子组件之间使用相同的间距
			 * @param {String} mode 平分间距模式，可选值有：'space-between'|'space-around'|'space-evenly'
			 */
			setEqualMode(mode: string): void;

			/**
			 * 设置子组件之间的间距
			 * @param {Number} gap 距离值
			 */
			setGap(gap: number): void;

			/**
			 * 获取子组件在垂直方向相对于容器的对齐方式
			 * @return {String} 对齐方式：'top'|'middle'|'bottom'
			 */
			getVAlign(): string;

			/**
			 * 设置子组件在垂直方向相对于容器的对齐方式
			 * @param {String} vAlign 对齐方式：'top'|'middle'|'bottom'
			 */
			setVAlign(vAlign: string): void;
		}

		/**
		 * 水平按钮组，内置了一个 ht.ui.Radios 对象(可通过 getRadios() 获取)，加入到此布局器的按钮自动被 radios 管理，高度被设置为填满此布局器
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.HBoxLayout}
		 */
		export class HButtonGroup extends HBoxLayout {
			/**
			 * 获取按钮状态管理器
			 * @return {ht.ui.Radios}
			 */
			getRadios(): ht.ui.Radios;

			/**
			 * 选中指定下标的按钮
			 * @param {Number} index 下标
			 */
			select(index: number): void;
		}

		/**
		 * 此布局器将子组件放置在同一垂直列中；
		 * 样式属性(不含从父类继承)：align, vAlign, equalMode, gap
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，布局器中放了两个按钮，第一个按钮的高度根据自身内容决定，第二个按钮的高度填满容器剩余的高度
		 * var btn1 = new ht.ui.Button();
		 * btn1.setText('button1');
		 * var btn2 = new ht.ui.Button();
		 * btn2.setText('button2');
		 * var vBox = new ht.ui.VBoxLayout();
		 * vBox.addView(btn1);
		 * // 第二个按钮填满容器的剩余高度
		 * vBox.addView(btn2, {height: 'match_parent'});
		 */
		export class VBoxLayout extends ViewGroup {
			/**
			 * 获取子组件相对容器的垂直方向方式
			 * @return {String} 垂直对齐方式：'top'|'middle'|'bottom'
			 */
			getVAlign(): string;

			/**
			 * 获取平分间距模式
			 * @return {String} 平分间距模式：'space-between'|'space-around'|'space-evenly'
			 */
			getEqualMode(): string;

			/**
			 * 获取子组件之间的间距
			 * @return {Number} 距离值
			 */
			getGap(): number;

			/**
			 * 设置子组件相对容器的垂直对齐方式
			 * @param  {String} vAlign 垂直对齐方式，可选值有：'top'|'middle'|'bottom'
			 */
			setVAlign(vAlign: string): void;

			/**
			 * 设置平分间距模式；在这种模式下，子组件之间使用相同的间距
			 * @param {String} mode 平分间距模式，可选值有：'space-between'|'space-around'|'space-evenly'
			 */
			setEqualMode(mode: string): void;

			/**
			 * 设置子组件之间的间距
			 * @param {Number} gap 距离值
			 */
			setGap(gap: number): void;

			/**
			 * 获取子组件在水平方向相对于容器的对齐方式
			 * @return {String} 对齐方式：'left'|'center'|'right'
			 */
			getAlign(): string;

			/**
			 * 设置子组件在水平方向相对于容器的对齐方式
			 * @param {String} vAlign 对齐方式：'left'|'center'|'right'
			 */
			setAlign(vAlign: string): void;
		}

		/**
		 * 垂直按钮组，内置了一个 ht.ui.Radios 对象(可通过 getRadios() 获取)，加入到此布局器的按钮自动被 radios 管理，宽度被设置为填满此布局器
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.VBoxLayout}
		 */
		export class VButtonGroup extends VBoxLayout {
			/**
			 * 获取按钮状态管理器
			 * @return {ht.ui.Radios}
			 */
			getRadios(): ht.ui.Radios;

			/**
			 * 选中指定下标的按钮
			 * @param {Number} index 下标
			 */
			select(index: number): void;
		}

		/**
		 * 此布局器将自身空间按照行列数划分为 row * column 个单元格，子组件可以放到一个或多个单元格(跨行、跨列)中；
		 * 子组件通过布局参数可以控制是否填满单元格以及不填满单元格时在单元格中的对齐方式；
		 * 布局器会通过遍历列的多个组件，根据每个组件的 preferredSize 计算列宽度；
		 * 但是一旦出现组件跨列的情况就会无法计算，此时可能需要调用 setColumnPreferredWidth(columnIndex, width) 手动指定
		 * 样式属性(不含从父类继承)：columnGap, rowGap
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * var btn1, btn2, btn3, btn4, btn5, btn6, btn7;
		 * // ... 初始化七个按钮
		 * var tableLayout = new ht.ui.TableLayout();
		 * // 设置四列的默认宽度(非必须，HT 会尝试自动计算，但是如果有组件跨列的情况就就可能无法计算)
		 * tableLayout.setColumnPreferredWidth(0, 100);
		 * tableLayout.setColumnPreferredWidth(1, 100);
		 * tableLayout.setColumnPreferredWidth(2, 100);
		 * tableLayout.setColumnPreferredWidth(3, 100);
		 * // 设置四列的权重值(非必须)
		 * tableLayout.setColumnWeight(0, 0.1);
		 * tableLayout.setColumnWeight(1, 0.1);
		 * tableLayout.setColumnWeight(2, 0.1);
		 * tableLayout.setColumnWeight(3, 0.1);
		 * // 第一行分成四列，包含四个按钮，每个按钮占用一个单元格
		 * var tableRow0 = new ht.ui.TableRow();
		 * tableRow0.addView(btn1);
		 * tableRow0.addView(btn2);
		 * tableRow0.addView(btn3);
		 * tableRow0.addView(btn4);
		 * // 第二行分成四列，包含三个按钮，第一个按钮跨两列占两个单元格
		 * var tableRow1 = new ht.ui.TableRow();
		 * tableRow1.addView(btn5, {colspan: 2});
		 * tableRow1.addView(btn6);
		 * tableRow1.addView(btn7);
		 * 
		 * tableLayout.addView(tableRow0);
		 * tableLayout.addView(tableRow1);
		 */
		export class TableLayout extends ViewGroup {
			/**
			 * 获取列间距
			 * @return {Number} 列间距
			 */
			getColumnGap(): number;

			/**
			 * 获取行间距
			 * @return {Number} 行间距
			 */
			getRowGap(): number;

			/**
			 * 获取列首选宽度
			 * @param {Number} index 列索引
			 * @return {Number} 首选宽度
			 */
			getColumnPreferredWidth(index: number): number;

			/**
			 * 获取列宽度权重值，默认为 0.1
			 * @param {Number} index 列索引
			 * @return {Number} 权重值
			 */
			getColumnWeight(index: number): number;

			/**
			 * 获取列数
			 * @return {Number} 列数
			 */
			getColumnSize(): number;

			/**
			 * 设置列间距
			 * @param {Number} gap 列间距
			 */
			setColumnGap(gap: number): void;

			/**
			 * 设置行间距
			 * @param {Number} gap 行间距
			 */
			setRowGap(gap: number): void;

			/**
			 * 设置列首选宽度
			 * @param {Number} index 列索引
			 * @param {Number} width 宽度值
			 */
			setColumnPreferredWidth(index: number, width: number): void;

			/**
			 * 设置列宽度权重；如果布局器的总宽度大于所有列的首选宽度之和，那么剩余的宽度就根据权重分配，如多余出 100px 的宽度，
			 * 第一列的权重值为 0.1，第二列的权重值为 0.4，那么第一列获得 100 × 0.1 / (0.1 + 0.4) = 20px，第二列获得 100 × 0.4 / (0.1 + 0.4) = 80px；
			 * @param {Number} index 列索引
			 * @param {Number} weight 权重值
			 */
			setColumnWeight(index: number, weight: number): void;
		}

		/**
		 * 此组件管理着 TableLayout 中的一行子组件；
		 * 需要注意的是，这并不是一个真正的可视化组件(没有从 ht.ui.View 继承)，只是 TableLayout 中一行子组件的逻辑管理单位；
		 * 此组件会遍历行中的多个子组件，根据每个子组件的 preferredSize 计算行高度
		 * 但是一旦出现子组件跨行的情况就会无法计算，此时可能需要调用 setPreferredHeight(height) 手动指定；
		 * 样式属性：preferredHeight, weight, visible
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 */
		export class TableRow {
			constructor(properties?: Object);

			/**
			 * 派发属性变化事件
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			firePropertyChange(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 派发属性变化事件，{firePropertyChange} 的缩写
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 增加属性事件变化监听函数
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 增加属性事件变化监听函数，{addPropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除属性事件变化监听器
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 删除属性事件变化监听器，{removePropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			ump(listener: (event: object) => void, scope?: object): void;

			/**
			 * 获取样式属性映射表，格式为：{'preferredHeight': true ...}
			 * @return {Object} 样式属性映射表
			 */
			getStyleProperties(): object;

			/**
			 * 获取组件的样式名；如果有多个样式名，以空格分开，如：'header title'；注意此样式是指 HT 的样式，而非 CSS 样式
			 * @return {String} 样式名
			 */
			getStyle(): string;

			/**
			 * 获取样式属性对应的样式值
			 * @param {String} property 属性名
			 * @return {Object} 样式值
			 */
			getStyleValue(property: string): any;

			/**
			 * 获取组件匹配到的样式
			 * @return {Object}
			 */
			getMatchedStyles(): object;

			/**
			 * 判断属性是否是样式属性
			 * @param  {String}  property 属性名
			 * @return {Boolean} 是否是样式属性
			 */
			isStyleProperty(property: string): boolean;

			/**
			 * 判断行是否可见
			 * @return {Boolean} 是否可见
			 */
			isVisible(): boolean;

			/**
			 * 获取唯一标识
			 * @return {Object} 唯一标识
			 */
			getId(): any;

			/**
			 * 取属性的值
			 * @param {String} name 属性名
			 */
			getPropertyValue(name: string): void;

			/**
			 * 获取父容器，即所属的 TableLayout
			 * @return {ht.ui.TableLayout} 父容器
			 */
			getParent(): ht.ui.TableLayout;

			/**
			 * 获取子组件列表
			 * @return {ht.List} 子组件列表
			 */
			getChildren(): ht.List;

			/**
			 * 获取子组件的 layoutParams
			 * @param {ht.ui.View} 子组件
			 * @return {Object} layoutParams
			 */
			getChildLayoutParams(child: ht.ui.View): object;

			/**
			 * 获取行首选高度
			 * @return {Number} 首选宽度
			 */
			getPreferredHeight(): number;

			/**
			 * 获取行权重值，默认为 0.1
			 * @return {Number} 权重值
			 */
			getWeight(): number;

			/**
			 * 设置属性值并派发事件，自定义 set 函数内部应该调用此函数设值
			 * @param {String} name 属性名
			 * @param {Object} value 属性值
			 */
			setPropertyValue(name: string, value: any): void;

			/**
			 * 设置唯一标识
			 * @param {String|Number} id 唯一标识
			 */
			setId(id: string | number): void;

			/**
			 * 设置行首选高度
			 * @param {Number} height 高度值
			 */
			setPreferredHeight(height: number): void;

			/**
			 * 设置行高度权重；如果布局器的总高度大于所有行的首选高度之和，那么剩余的高度就根据权重分配，如多余出 100px 的高度，
			 * 第一行的权重值为 0.1，第二行的权重值为 0.4，那么第一行获得 100 × 0.1 / (0.1 + 0.4) = 20px，第二行获得 100 × 0.4 / (0.1 + 0.4) = 80px；
			 * @param {Number} weight 权重值
			 */
			setWeight(weight: number): void;

			/**
			 * 设置组件的样式名；如果有多个样式名，以空格分开，如：'header title'；注意此样式是指 HT 的样式，而非 CSS 样式
			 * @param {String} styleName 样式名
			 */
			setStyle(styleName: string): void;

			/**
			 * 设置行是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setVisible(visible: boolean): void;

			/**
			 * 添加子组件
			 * @param {ht.ui.View} view 子组件
			 * @param {Object} [params] 布局参数
			 * @param {Number} [index] 在子组件列表中的插入位置
			 */
			addView(view: ht.ui.View, params?: object, index?: number): void;

			/**
			 * 删除子组件
			 * @param {ht.ui.View} view 要删除的子组件
			 */
			removeView(view: ht.ui.View): void;

			/**
			 * 删除子组件列表中对应下标为 index 的子组件
			 * @param {Number} index 子组件下标
			 */
			removeViewAt(index: number): void;

			/**
			 * 遍历子组件列表根据 id 查找匹配的子组件
			 * @param {String|Number} id 子组件 id
			 * @param {Boolean} recursive 是否递归查找
			 * @return {ht.ui.View} 匹配到的子组件
			 */
			findViewById(id: string | number, recursive: boolean): ht.ui.View;

			/**
			 * 删除所有子组件
			 */
			clear(): void;
		}

		/**
		 * 此布局器将自身空间划分为上、下、左、右、中间五个区域，每个区域可以放置一个子组件
		 * 区域之间的分隔条样式(宽度、颜色等)由 splitterXXX 控制；比如分隔条尺寸由 splitterSize 决定，而分隔条的交互尺寸由 splitterHitSize 属性决定
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，在布局的顶部、左侧、中间各放了一个按钮
		 * var btnLeft = new ht.ui.Button({ text: 'Left' });
		 * 
		 * var btnTop = new ht.ui.Button({ text: 'Top' });
		 * 
		 * var btnCenter = new ht.ui.Button({ text: 'center' });
		 * 
		 * var borderLayout = new ht.ui.BorerLayout();
		 * borderLayout.addView(btnLeft, {region: 'left'});
		 * borderLayout.addView(btnTop, {region: 'top'});
		 * borderLayout.addView(btnBottom, {region: 'bottom'});
		 */
		export class BorderLayout extends ViewGroup {
			/**
			 * 获取分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getSplitter(): string | object;

			/**
			 * 获取分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getHoverSplitter(): string | object;

			/**
			 * 获取 hover 状态的分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getHoverSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态的分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getActiveSplitter(): string | object;

			/**
			 * 获取 active 状态的分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getActiveSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取拖拽分割条时的提示线的颜色
			 * @return {color} 颜色值
			 */
			getResizeHintBackground(): string;

			/**
			 * 判断分隔条是否可见；如果是数组，则表示：[上分隔条是否可见, 右分隔条是否可见, 下分隔条是否可见, 左分隔条是否可见]
			 * @return {Boolean|Array} 分隔条是否可见，默认为 true
			 */
			isSplitterVisible(): boolean | Array<boolean>;

			/**
			 * 拖拽分割条时是否立即调整子组件尺寸，默认为 false，即松手后调整
			 * @return {Boolean} 是否立即调整子组件尺寸
			 */
			isContinuous(): boolean;

			/**
			 * 展开合并图标是否使用分割条的状态(比如鼠标移动到分割条上时展开合并图标也根据状态切换)
			 * @return {Boolean}
			 */
			isUseSplitterStateForToggle(): boolean;

			/**
			 * 判断上分隔条是否可见
			 * @return {Boolean} 上分隔条是否可见，默认为 true
			 */
			isTopSplitterVisible(): boolean;

			/**
			 * 判断右分隔条是否可见
			 * @return {Boolean} 右分隔条是否可见，默认为 true
			 */
			isRightSplitterVisible(): boolean;

			/**
			 * 判断下分隔条是否可见
			 * @return {Boolean} 下分隔条是否可见，默认为 true
			 */
			isBottomSplitterVisible(): boolean;

			/**
			 * 判断左分隔条是否可见
			 * @return {Boolean} 左分隔条是否可见，默认为 true
			 */
			isLeftSplitterVisible(): boolean;

			/**
			 * 获取分隔条显示尺寸；如果是数组，则表示：[上分隔条的显示高度, 右分隔条的显示宽度, 下分隔条的显示高度, 左分隔条的显示宽度]
			 * @return {Number|Array} 分隔条显示尺寸，默认为 6
			 */
			getSplitterSize(): number | Array<number>;

			/**
			 * 获取上分隔条显示高度
			 * @return {Number} 上分隔条显示高度，默认为 6
			 */
			getTopSplitterSize(): number;

			/**
			 * 获取右分隔条显示宽度
			 * @return {Number} 右分隔条显示宽度，默认为 6
			 */
			getRightSplitterSize(): number;

			/**
			 * 获取下分隔条显示高度
			 * @return {Number} 下分隔条显示高度，默认为 6
			 */
			getBottomSplitterSize(): number;

			/**
			 * 获取左分隔条显示宽度
			 * @return {Number} 左分隔条显示宽度，默认为 6
			 */
			getLeftSplitterSize(): number;

			/**
			 * 获取分隔条的交互尺寸；如果是数组，则表示：[上分隔条的交互高度, 右分隔条的交互宽度, 下分隔条的交互高度, 左分隔条的交互宽度]
			 * 如果分隔条显示尺寸很小，可能会很难操作，将此属性调整变大可扩大分隔条的响应区域
			 * @return {Number|Array} 分隔条尺寸
			 */
			getSplitterHitSize(): number | Array<number>;

			/**
			 * 获取上分隔条交互高度
			 * @return {Number} 上分隔条交互高度
			 */
			getTopSplitterHitSize(): number;

			/**
			 * 获取右分隔条交互宽度
			 * @return {Number} 右分隔条交互宽度
			 */
			getRightSplitterHitSize(): number;

			/**
			 * 获取下分隔条交互高度
			 * @return {Number} 下分隔条交互高度
			 */
			getBottomSplitterHitSize(): number;

			/**
			 * 获取左分隔条交互宽度
			 * @return {Number} 左分隔条交互宽度
			 */
			getLeftSplitterHitSize(): number;

			/**
			 * 判断分隔条是否可以拖拽调整位置；如果是数组，则表示：[上分隔条是否可拖拽, 右分隔条是否可拖拽, 下分隔条是否可拖拽, 左分隔条是否可拖拽]
			 * @return {Boolean|Array} 分隔条是否可拖拽，默认为 true
			 */
			isResizable(): boolean | Array<boolean>;

			/**
			 * 判断上分隔条是否可以拖拽调整位置
			 * @return {Boolean} 上分隔条是否可拖拽，默认为 true
			 */
			isTopResizable(): boolean;

			/**
			 * 判断右分隔条是否可以拖拽调整位置
			 * @return {Boolean} 右分隔条是否可拖拽，默认为 true
			 */
			isRightResizable(): boolean;

			/**
			 * 判断下分隔条是否可以拖拽调整位置
			 * @return {Boolean} 下分隔条是否可拖拽，默认为 true
			 */
			isBottomResizable(): boolean;

			/**
			 * 判断左分隔条是否可以拖拽调整位置
			 * @return {Boolean} 左分隔条是否可拖拽，默认为 true
			 */
			isLeftResizable(): boolean;

			/**
			 * 获取展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getToggle(): string | object;

			/**
			 * 获取展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getHoverToggle(): string | object;

			/**
			 * 获取 hover 状态的展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getHoverToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态的展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getActiveToggle(): string | object;

			/**
			 * 获取 active 状态的展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getActiveToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断展开合并图标是否可见；如果是数组，则表示：[上展开合并图标是否可见, 右展开合并图标是否可见, 下展开合并图标是否可见, 左展开合并图标是否可见]
			 * @return {Boolean|Array} 展开合并图标是否可见，默认为 true
			 */
			isToggleVisible(): boolean | Array<boolean>;

			/**
			 * 判断上展开合并图标是否可见
			 * @return {Boolean} 上展开合并图标是否可见，默认为 true
			 */
			isTopToggleVisible(): boolean;

			/**
			 * 判断右展开合并图标是否可见
			 * @return {Boolean} 右展开合并图标是否可见，默认为 true
			 */
			isRightToggleVisible(): boolean;

			/**
			 * 判断下展开合并图标是否可见
			 * @return {Boolean} 下展开合并图标是否可见，默认为 true
			 */
			isBottomToggleVisible(): boolean;

			/**
			 * 判断左展开合并图标是否可见
			 * @return {Boolean} 左展开合并图标是否可见，默认为 true
			 */
			isLeftToggleVisible(): boolean;

			/**
			 * 获取展开合并图标的尺寸；如果是数组，则表示：[上展开合并图标宽度, 右展开合并图标高度, 下展开合并图标宽度, 左展开合并图标高度]
			 * @return {Number|Array} 展开合并图标的尺寸，默认为 70
			 */
			getToggleSize(): number | Array<number>;

			/**
			 * 获取展开合并图标的位置；如果是数组，则表示：[上展开合并图标位置, 右展开合并图标位置, 下展开合并图标位置, 左展开合并图标位置]
			 * @return {Number|Array} 展开合并图标的位置，默认为 0.5
			 */
			getTogglePosition(): number | Array<number>;

			/**
			 * 获取上展开合并图标的位置
			 * @return {Number} 上展开合并图标的位置
			 */
			getTopTogglePosition(): number;

			/**
			 * 获取右展开合并图标的位置
			 * @return {Number} 右展开合并图标的位置
			 */
			getRightTogglePosition(): number;

			/**
			 * 获取下展开合并图标的位置
			 * @return {Number} 下展开合并图标的位置
			 */
			getBottomTogglePosition(): number;

			/**
			 * 获取左展开合并图标的位置
			 * @return {Number} 左展开合并图标的位置
			 */
			getLeftTogglePosition(): number;

			/**
			 * 获取上展开合并图标的宽度
			 * @return {Number} 上展开合并图标的宽度，默认为 40
			 */
			getTopToggleSize(): number;

			/**
			 * 获取右展开合并图标的高度
			 * @return {Number} 右展开合并图标的高度，默认为 40
			 */
			getRightToggleSize(): number;

			/**
			 * 获取下展开合并图标的宽度
			 * @return {Number} 下展开合并图标的宽度，默认为 40
			 */
			getBottomToggleSize(): number;

			/**
			 * 获取左展开合并图标的高度
			 * @return {Number} 左展开合并图标的高度，默认为 40
			 */
			getLeftToggleSize(): number;

			/**
			 * 获取左侧区域宽度
			 * @return {Number} 左侧区域宽度；如果为空，取左侧子组件的首选宽度
			 */
			getLeftWidth(): number;

			/**
			 * 获取右侧区域宽度
			 * @return {Number} 右侧区域宽度；如果为空，取右侧子组件的首选宽度
			 */
			getRightWidth(): number;

			/**
			 * 获取顶部区域高度
			 * @return {Number} 顶部区域高度；如果为空，取顶部子组件的首选高度
			 */
			getTopHeight(): number;

			/**
			 * 获取底部区域高度
			 * @return {Number} 底部区域高度；如果为空，取底部子组件的首选高度
			 */
			getBottomHeight(): number;

			/**
			 * 判断左侧区域是否展开
			 * @return {Boolean} 左侧区域是否展开，默认为 true
			 */
			isLeftExpanded(): boolean;

			/**
			 * 判断右侧区域是否展开
			 * @return {Boolean} 右侧区域是否展开，默认为 true
			 */
			isRightExpanded(): boolean;

			/**
			 * 判断顶部区域是否展开
			 * @return {Boolean} 顶部区域是否展开，默认为 true
			 */
			isTopExpanded(): boolean;

			/**
			 * 判断底部区域是否展开
			 * @return {Boolean} 底部区域是否展开，默认为 true
			 */
			isBottomExpanded(): boolean;

			/**
			 * 获取左侧区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getLeftView(): ht.ui.View;

			/**
			 * 设置左侧区域内的子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Object} layoutParams 布局参数
			 */
			setLeftView(child: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取右侧区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getRightView(): ht.ui.View;

			/**
			 * 设置右侧区域内的子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Object} layoutParams 布局参数
			 */
			setRightView(child: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取顶部区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getTopView(): ht.ui.View;

			/**
			 * 设置顶部区域内的子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Object} layoutParams 布局参数
			 */
			setTopView(child: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取底部区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getBottomView(): ht.ui.View;

			/**
			 * 设置底部区域内的子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Object} layoutParams 布局参数
			 */
			setBottomView(child: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取中间区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getCenterView(): ht.ui.View;

			/**
			 * 设置中间区域内的子组件
			 * @param {ht.ui.View} child 子组件
			 * @param {Object} layoutParams 布局参数
			 */
			setCenterView(child: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取指定区域内的子组件
			 * @param {String} region 区域，可选值为：'top'|'right'|'bottom'|'left'|'center'
			 * @return {ht.ui.View} 子组件
			 */
			getChildByRegion(region: string): ht.ui.View;

			/**
			 * 获取事件对象下展开合并图标所在的区域
			 * @param {Event} event 事件对象
			 * @return {String} 展开合并图标所在的区域，值可能为：'top'|'right'|'bottom'|'left'
			 */
			getToggleAt(event: object): string;

			/**
			 * 获取事件对象下分隔条所在的区域
			 * @param {Event} event 事件对象
			 * @return {String} 分隔条所在的区域，值可能为：'top'|'right'|'bottom'|'left'
			 */
			getSplitterAt(event: object): string;

			/**
			 * 设置分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setSplitter(splitter: string | object): void;

			/**
			 * 设置分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setHoverSplitter(splitter: string | object): void;

			/**
			 * 设置 hover 状态的分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setHoverSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态的分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setActiveSplitter(splitter: string | object): void;

			/**
			 * 设置 active 状态的分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setActiveSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置分隔条是否可见，默认为 true
			 * @param {Boolean|Array} visible 分隔条是否可见；如果是数组，则表示：[上分隔条是否可见, 右分隔条是否可见, 下分隔条是否可见, 左分隔条是否可见]
			 */
			setSplitterVisible(visible: boolean | Array<boolean>): void;

			/**
			 * 设置拖拽分割条时是否立即调整子组件尺寸，如果设为 false，则松手后调整
			 * @param {Boolean} continuous 是否立即调整子组件尺寸
			 */
			setContinuous(continuous: boolean): void;

			/**
			 * 设置展开合并图标是否使用分割条的状态(比如鼠标移动到分割条上时展开合并图标也根据状态切换)
			 * @param {Boolean} useSplitterStateForToggle
			 */
			setUseSplitterStateForToggle(useSplitterStateForToggle: boolean): void;

			/**
			 * 设置拖拽分割条时的提示线的颜色
			 * @param {color} background 颜色值
			 */
			setResizeHintBackground(background: string): void;

			/**
			 * 设置分隔条显示尺寸，默认为 6
			 * @param {Number|Array} size 分隔条显示尺寸；如果是数组，则表示：[上分隔条的显示高度, 右分隔条的显示宽度, 下分隔条的显示高度, 左分隔条的显示宽度]
			 */
			setSplitterSize(size: number | Array<number>): void;

			/**
			 * 设置分隔条交互尺寸
			 * 如果分隔条显示尺寸很小，可能会很难操作，将此属性调整变大可扩大分隔条的响应区域
			 * @param {Number|Array} size 分隔条交互尺寸；如果是数组，则表示：[上分隔条的交互高度, 右分隔条的交互宽度, 下分隔条的交互高度, 左分隔条的交互宽度]
			 */
			setSplitterHitSize(size: number | Array<any>): void;

			/**
			 * 设置分隔条是否可以拖拽调整位置，默认为 true
			 * @param {Boolean|Array} resizable 分隔条是否可拖拽；如果是数组，则表示：[上分隔条是否可拖拽, 右分隔条是否可拖拽, 下分隔条是否可拖拽, 左分隔条是否可拖拽]
			 */
			setResizable(resizable: boolean | Array<boolean>): void;

			/**
			 * 设置展开合并图标，可以是颜色或者图片等；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setToggle(toggle: string | object): void;

			/**
			 * 设置展开合并图标的 Drawable 对象；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的展开合并图标，可以是颜色或者图片等；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setHoverToggle(toggle: string | object): void;

			/**
			 * 设置 hover 状态的展开合并图标的 Drawable 对象；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setHoverToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态的展开合并图标，可以是颜色或者图片等；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setActiveToggle(toggle: string | object): void;

			/**
			 * 设置 active 状态的展开合并图标的 Drawable 对象；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setActiveToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置展开合并图标是否可见，默认为 true
			 * @param {Boolean|Array} visible 展开合并图标是否可见；如果是数组，则表示：[上展开合并图标是否可见, 右展开合并图标是否可见, 下展开合并图标是否可见, 左展开合并图标是否可见]
			 */
			setToggleVisible(visible: boolean | Array<Boolean>): void;

			/**
			 * 设置展开合并图标的尺寸，默认为 70
			 * @param {Number|Array} size 展开合并图标的尺寸；如果是数组，则表示：[上展开合并图标宽度, 右展开合并图标高度, 下展开合并图标宽度, 左展开合并图标高度]
			 */
			setToggleSize(size: number | Array<number>): void;

			/**
			 * 设置展开合并图标的位置
			 * @param {Number|Array} position 展开合并图标的位置；如果是数组，则表示：[上展开合并图标位置, 右展开合并图标位置, 下展开合并图标位置, 左展开合并图标位置]
			 * 
			 * 如果位置值小于 0，则表示右侧或下侧的距离
			 * 如果位置值是 0 到 1 之间的小数，则表示百分比
			 * 其它值被当作上侧或左侧的距离
			 */
			setTogglePosition(position: number | Array<Number>): void;

			/**
			 * 设置左侧区域宽度，如果为空，取左侧子组件的首选宽度
			 * @param {Number} width 宽度值
			 */
			setLeftWidth(width: number): void;

			/**
			 * 设置右侧区域宽度，如果为空，取右侧子组件的首选宽度
			 * @param {Number} width 宽度值
			 */
			setRightWidth(width: number): void;

			/**
			 * 设置顶部区域高度，如果为空，取顶部子组件的首选高度
			 * @param {Number} height 高度值
			 */
			setTopHeight(height: number): void;

			/**
			 * 设置底部区域高度，如果为空，取底部子组件的首选高度
			 * @param {Number} height 高度值
			 */
			setBottomHeight(height: number): void;

			/**
			 * 设置左侧区域是否展开，默认为 true
			 * @param {Boolean} expanded 是否展开
			 */
			setLeftExpanded(expanded: boolean): void;

			/**
			 * 设置右侧区域是否展开，默认为 true
			 * @param {Boolean} expanded 是否展开
			 */
			setRightExpanded(expanded: boolean): void;

			/**
			 * 设置顶部区域是否展开，默认为 true
			 * @param {Boolean} expanded 是否展开
			 */
			setTopExpanded(expanded: boolean): void;

			/**
			 * 设置底部区域是否展开，默认为 true
			 * @param {Boolean} expanded 是否展开
			 */
			setBottomExpanded(expanded: boolean): void;
		}

		/**
		 * 此布局器将自身空间划分为上、下两个区域或左、右两个区域，每个区域可以放置一个子组件
		 * @param {ht.ui.View|Object} [firstView] 第一个区域的组件或是属性配置对象
		 * @param {ht.ui.View} [secondView] 第二个区域的组件
		 * @param {String} [orientation] 布局方向
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，在布局的左侧放了一个按钮，固定 200px 宽，右侧放了个按钮，宽高填满父容器
		 * var btnLeft = new ht.ui.Button();
		 * btnLeft.setText('Left');
		 * 
		 * var btnRight = new ht.ui.Button();
		 * btnRight.setText('Top');
		 * 
		 * var splitLayout = new ht.ui.SplitLayout();
		 * // 左侧固定宽度 200px
		 * splitLayout.setPositionType('absoluteFirst');
		 * splitLayout.setPosition(200);
		 * 
		 * splitLayout.addView(btnLeft, {region: 'first'});
		 * splitLayout.addView(btnRight, {region: 'second'});
		 */
		export class SplitLayout extends ViewGroup {
			constructor(firstView?: ht.ui.View | object, secondView?: ht.ui.View, orientation?: string);

			/**
			 * 获取分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getSplitter(): string | object;

			/**
			 * 获取分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getHoverSplitter(): string | object;

			/**
			 * 获取 hover 状态的分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getHoverSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态的分隔条的背景，可以是颜色或者图片等
			 * @return {Object} 组件背景
			 */
			getActiveSplitter(): string | object;

			/**
			 * 获取 active 状态的分隔条的背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 分隔条背景
			 */
			getActiveSplitterDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取拖拽分割条时的提示线的颜色
			 * @return {color} 颜色值
			 */
			getResizeHintBackground(): string;

			/**
			 * 判断分隔条是否可见
			 * @return {Boolean} 分隔条是否可见，默认为 true
			 */
			isSplitterVisible(): boolean;

			/**
			 * 拖拽分割条时是否立即调整 position，默认为 false，即松手后调整
			 * @return {Boolean} 是否立即调整 position
			 */
			isContinuous(): boolean;

			/**
			 * 展开合并图标是否使用分割条的状态(比如鼠标移动到分割条上时展开合并图标也根据状态切换)
			 * @return {Boolean}
			 */
			isUseSplitterStateForToggle(): boolean;

			/**
			 * 获取分隔条显示尺寸
			 * @return {Number} 分隔条显示尺寸，默认为 6
			 */
			getSplitterSize(): number;

			/**
			 * 获取分隔条交互尺寸
			 * 如果分隔条显示尺寸很小，可能会很难操作，将此属性调整变大可扩大分隔条的响应区域
			 * @return {Number} 分隔条交互尺寸
			 */
			getSplitterHitSize(): number;

			/**
			 * 判断分隔条是否可以拖拽调整位置
			 * @return {Boolean} 分隔条是否可拖拽，默认为 true
			 */
			isResizable(): boolean;

			/**
			 * 获取展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getToggle(): string | object;

			/**
			 * 获取展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getHoverToggle(): string | object;

			/**
			 * 获取 hover 状态的展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getHoverToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态的展开合并图标，可以是颜色或者图片等
			 * @return {Object} 展开合并图标
			 */
			getActiveToggle(): string | object;

			/**
			 * 获取 active 状态的展开合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开合并图标
			 */
			getActiveToggleDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断展开合并图标是否可见
			 * @return {Boolean} 展开合并图标是否可见，默认为 true
			 */
			isToggleVisible(): boolean;

			/**
			 * 获取展开合并图标的尺寸
			 * @return {Number} 展开合并图标的尺寸，默认为 40
			 */
			getToggleSize(): number;

			/**
			 * 获取展开合并图标的位置
			 * @return {Number} 展开合并图标的位置，默认为 0.5
			 */
			getTogglePosition(): number;

			/**
			 * 获取展开合并图标之间的的距离
			 * @return {Number} 展开合并图标之间的距离，默认为 10
			 */
			getToggleGap(): number;

			/**
			 * 获取布局方式，支持以下三种方式：
			 * 	 'percentage' 百分比方式，左右或上下区域按照百分比分配，position 的值必须在 0 - 1 之间 
			 * 	 'absoluteFirst' 左侧区域使用固定宽度或顶部区域使用固定高度，position 指定固定的像素数 
			 * 	 'absoluteSecond' 右侧区域使用固定宽度或底部区域使用固定高度，position 指定固定的像素数 
			 * @return {String} 布局方式，默认为 'percentage'
			 */
			getPositionType(): string;

			/**
			 * 获取布局值；positionType 为 'percentage' 时表示百分比；persitonType 为 'absoluteFirst' 或 'absoluteSecond' 时表示像素数
			 * @return {Number} 布局值，默认为 0.5
			 */
			getPosition(): number;

			/**
			 * 获取布局方向，支持以下两种方向：
			 *  'h' 或 'horizontal' 水平方向(即左右分割) 
			 *  'v' 或 'vertical' 垂直方向(即上下分割) 
			 * @return {String} 布局方向，默认为 'h'
			 */
			getOrientation(): string;

			/**
			 * 获取被折叠的区域
			 * @return {String} 被折叠的区域，值可能为 'first' 或 'second' 或 null
			 */
			getCollapseRegion(): string | null;

			/**
			 * 获取第一个区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getFirstView(): ht.ui.View;

			/**
			 * 获取第二个区域内的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getSecondView(): ht.ui.View;

			/**
			 * 获取指定区域内的子组件
			 * @param {String} region 区域，可选值为：'first'|'second'
			 * @return {ht.ui.View} 子组件
			 */
			getChildByRegion(region: string): ht.ui.View;

			/**
			 * 获取事件对象下的展开合并图标
			 * @param {Event} event 事件对象
			 * @return {String} 展开合并图标，值可能为：'expand'|'collapse'
			 */
			getToggleAt(event: object): string;

			/**
			 * 判断是否点击中分隔条
			 * @param {Event} event 事件对象
			 * @return {Boolean} 是否点击中分隔条
			 */
			splitterHitTest(event: object): boolean;

			/**
			 * 设置分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setSplitter(splitter: string | object): void;

			/**
			 * 设置分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setHoverSplitter(splitter: string | object): void;

			/**
			 * 设置 hover 状态的分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setHoverSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态的分隔条的背景，可以是颜色或者图片等
			 * @param {Object} splitter 颜色值、图片名、图片路径、矢量对象等
			 */
			setActiveSplitter(splitter: string | object): void;

			/**
			 * 设置 active 状态的分隔条背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 splitter 转换
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setActiveSplitterDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置分隔条是否可见，默认为 true
			 * @param {Boolean} visible 分隔条是否可见
			 */
			setSplitterVisible(visible: boolean): void;

			/**
			 * 设置拖拽分割条时是否立即调整 position，如果设为 false，则松手后调整
			 * @param {Boolean} continuous 是否立即调整 position
			 */
			setContinuous(continuous: boolean): void;

			/**
			 * 设置展开合并图标是否使用分割条的状态(比如鼠标移动到分割条上时展开合并图标也根据状态切换)
			 * @param {Boolean} useSplitterStateForToggle
			 */
			setUseSplitterStateForToggle(useSplitterStateForToggle: boolean): void;

			/**
			 * 设置拖拽分割条时的提示线的颜色
			 * @param {color} background 颜色值
			 */
			setResizeHintBackground(background: string): void;

			/**
			 * 设置分隔条显示尺寸，默认为 6
			 * @param {Number} size 分隔条显示尺寸
			 */
			setSplitterSize(size: number): void;

			/**
			 * 设置分隔条交互尺寸
			 * 如果分隔条显示尺寸很小，可能会很难操作，将此属性调整变大可扩大分隔条的响应区域
			 * @param {Number} size 分隔条交互尺寸
			 */
			setSplitterHitSize(size: number): void;

			/**
			 * 设置分隔条是否可以拖拽调整位置，默认为 true
			 * @param {Boolean} resizable 分隔条是否可拖拽
			 */
			setResizable(resizable: boolean): void;

			/**
			 * 设置展开合并图标，可以是颜色或者图片等；这个图标按照垂直分割模式下合并图标的方向设计即可
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setToggle(toggle: string | object): void;

			/**
			 * 设置展开合并图标的 Drawable 对象；这个图标按照垂直分割模式下合并图标的方向设计即可
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的展开合并图标，可以是颜色或者图片等；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setHoverToggle(toggle: string | object): void;

			/**
			 * 设置 hover 状态的展开合并图标的 Drawable 对象；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setHoverToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态的展开合并图标，可以是颜色或者图片等；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {Object} toggle 展开合并图标, 可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setActiveToggle(toggle: string | object): void;

			/**
			 * 设置 active 状态的展开合并图标的 Drawable 对象；这个图标按照顶部展开状态设计即可，其它三个方向会自动旋转
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 */
			setActiveToggleDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置展开合并图标是否可见，默认为 true
			 * @param {Boolean} visible 展开合并图标是否可见
			 */
			setToggleVisible(visible: boolean): void;

			/**
			 * 设置展开合并图标的尺寸，默认为 40
			 * @param {Number} size 展开合并图标的尺寸
			 */
			setToggleSize(size: number): void;

			/**
			 * 设置展开合并图标的位置
			 * @param {Number} position 展开合并图标的位置
			 *   如果位置值小于 0，则表示右侧或下侧的距离
			 *   如果位置值是 0 到 1 之间的小数，则表示百分比
			 *   其它值被当作上侧或左侧的距离
			 */
			setTogglePosition(position: number): void;

			/**
			 * 设置展开合并图标之间的的距离，默认为 10
			 * @param {Number} gap 展开合并图标之间的距离
			 */
			setToggleGap(gap: number): void;

			/**
			 * 设置布局方式，支持以下三种方式：
			 * 	 'percentage' 百分比方式，左右或上下区域按照百分比分配，position 的值必须在 0 - 1 之间，此为默认值 
			 * 	 'absoluteFirst' 左侧区域使用固定宽度或顶部区域使用固定高度，position 指定固定的像素数 
			 * 	 'absoluteSecond' 右侧区域使用固定宽度或底部区域使用固定高度，position 指定固定的像素数 
			 * @param {String} positionType 布局方式
			 */
			setPositionType(positionType: string): void;

			/**
			 * 设置布局值；positionType 为 'percentage' 时表示百分比；persitonType 为 'absoluteFirst' 或 'absoluteSecond' 时表示像素数；默认为 0.5
			 * @param {Number} position 布局值
			 */
			setPosition(position: number): void;

			/**
			 * 设置布局方向，支持以下两种方向：
			 *  'h' 或 'horizontal' 水平方向(即左右分割)，此为默认值
			 *  'v' 或 'vertical' 垂直方向(即上下分割) 
			 * @param {String} orientation 布局方向
			 */
			setOrientation(orientation: string): void;

			/**
			 * 设置被折叠的区域
			 * @param {String|null} region 被折叠的区域，可选值为 'first'|'second'|null
			 */
			setCollapseRegion(region: string | null): void;
		}

		/**
		 * 此布局器名为相对定位布局器，顾名思义，允许子组件相对于容器或其它子组件定位
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，将 btnCenter 放在容器的中心，然后将 btnBottom 放置在 btnCenter 下面并通过 marginTop 指定两个组件之间的间距
		 * var btnCenter = new ht.ui.Button();
		 * btnCenter.setText('Center');
		 * 
		 * var btnBottom = new ht.ui.Button();
		 * btnBottom.setText('Bottom');
		 * 
		 * var relativeLayout = new ht.ui.RelativeLayout();
		 * relativeLayout.addView(btnCenter, {align: 'center', vAlign: 'middle'});
		 * relativeLayout.addView(btnBottom, {align: 'center', toBottomOf: btnCenter, marginTop: 20});
		 */
		export class RelativeLayout extends ViewGroup {

		}

		/**
		 * 标签页布局器；此布局器将子组件无条件的放在内容区域，不会考虑子组件的 minSize、maxSize、margin 等布局参数
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中，在布局器中创建了五个标签，并选中最后一个
		 * tabLayout = new ht.ui.TabLayout();
		 * for (var i = 0; i < 5; i++) {
		 *     var button = new ht.ui.Button();
		 *     button.setText('Button' + i);
		 *     button.setLayoutParams({
		 *         icon: 'node_image',
		 *         title: 'Tab ' + i,
		 *         closable: i === 0 ? true: false
		 *     });
		 *     tabLayout.addView(button);
		 *   }
		 * tabLayout.setActiveViewIndex(0);
		 */
		export class TabLayout extends ViewGroup {
			/**
			 * 判断标签是否可拖拽调整位置，默认为 true
			 * @return {Boolean} 是否可拖拽调整位置
			 */
			isMovable(): boolean;

			/**
			 * 获取统一的标签宽度
			 * @param {ht.ui.View} view 子组件
			 * @return {Number} 宽度值
			 */
			getTabWidth(view: ht.ui.View): number;

			/**
			 * 计算文本宽度，结果被用来计算标签页的尺寸
			 * @param {String} text 文本内容
			 * @param {ht.ui.View} child 子组件
			 * @return {Number} 文本宽度
			 */
			getTextWidth(text: string, child: ht.ui.View): number;

			/**
			 * 获取标签高度
			 * @return {Number} 标签高度
			 */
			getTabHeight(): number;

			/**
			 * 获取指定子组件的标签文本；可重写自定义标签文本
			 * @param {ht.ui.View} view 子组件
			 * @return {Number} 标签文本
			 */
			getTitle(view: ht.ui.View): number;

			/**
			 * 获取标签之间的距离
			 * @return {Number} 标签之间的距离
			 */
			getTabGap(): number;

			/**
			 * 获取标签顶部到 tabHeader(标签行) 顶部的空白距离
			 * @return {Number} 距离
			 */
			getTabGapTop(): number;

			/**
			 * 获取标签头的位置，默认为 'top'
			 * @return {String} 标签头位置，值可能为：'left'|'right'|'top'|'bottom'|'left-vertical'|'right-vertical'
			 */
			getTabPosition(): string;

			/**
			 * 获取标签文字字体
			 * @return {String} 标签文字字体
			 */
			getTitleFont(): string;

			/**
			 * 获取标签文字左右两侧的间距
			 * @return {Number} 间距值
			 */
			getTabPadding(): number;

			/**
			 * 获取正常状态下标签文字的颜色
			 * @return {color} 颜色值
			 */
			getTitleColor(): string;

			/**
			 * 获取 Hover 状态下标签文字的颜色
			 * @return {color} 颜色值
			 */
			getHoverTitleColor(): string;

			/**
			 * 获取 Active 状态下标签文字的颜色
			 * @return {color} 颜色值
			 */
			getActiveTitleColor(): string;

			/**
			 * 获取 Move 状态下标签文字的颜色
			 * @return {color} 颜色值
			 */
			getMoveTitleColor(): string;

			/**
			 * 根据参数子组件的状态(normal、hover、active、move)，获取标签文字颜色；可重写返回自定义的颜色
			 * @param {ht.ui.View} view 子组件
			 * @return {color} 颜色值
			 */
			getCurrentTitleColor(view: ht.ui.View): string;

			/**
			 * 获取标签图标的宽度，默认为 16
			 * @return {Number} 图标宽度
			 */
			getIconWidth(): number;

			/**
			 * 获取标签图标的高度，默认为 16
			 * @return {Number} 图标高度
			 */
			getIconHeight(): number;

			/**
			 * 获取标签图标和文字之间的距离，默认为 4
			 * @return {Number} 图标和文字之间的距离
			 */
			getIconTitleGap(): number;

			/**
			 * 获取标签的关闭图标
			 * @return {Object} 关闭图标，可以是颜色或者图片等
			 */
			getCloseIcon(): string | object;

			/**
			 * 获取标签关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的标签的关闭图标
			 * @return {Object} 关闭图标，可以是颜色或者图片等
			 */
			getHoverCloseIcon(): string | object;

			/**
			 * 获取 hover 状态下的标签关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getHoverCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的标签的关闭图标
			 * @return {Object} 关闭图标，可以是颜色或者图片等
			 */
			getActiveCloseIcon(): string | object;

			/**
			 * 获取 active 状态下的标签关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getActiveCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 计算关闭图标的范围
			 * @param x 标签页绘制范围 x 坐标
			 * @param y 标签页绘制范围 y 坐标
			 * @param width 标签页绘制范围宽度
			 * @param height 标签页绘制范围高度
			 * @param iconX 图标中心 x 坐标
			 * @param iconY 图标中心 y 坐标
			 * @param tabPosition 标签头位置
			 * @param {ht.ui.View} child 子组件
			 * @return {Object} 关闭图标的范围，格式为：{x: 中心点 x 坐标, y: 中心点 y 坐标, width: 宽度, height: 高度 }
			 */
			getCloseRect(x: number, y: number, width: number, height: number, iconX: number, iconY: number, tabPosition: string, child: ht.ui.View): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取标签关闭图标尺寸
			 * @return {Number} 关闭图标的尺寸
			 */
			getCloseIconSize(): number;

			/**
			 * 获取关闭图标的水平中心坐标
			 * @return {Number} 水平中心坐标；如果小于 0，表示在右侧固定像素位置；如果大于 1，表示在左侧固定像素位置；如果在 0 - 1 之间，表示百分比
			 */
			getCloseIconX(): number;

			/**
			 * 获取关闭图标的垂直中心坐标
			 * @return {Number} 垂直中心坐标；如果小于 0，表示在底部固定像素位置；如果大于 1，表示在顶部固定像素位置；如果在 0 - 1 之间，表示百分比
			 */
			getCloseIconY(): number;

			/**
			 * 获取标签行背景，可以是颜色或者图片等
			 * @return {Object} 标签行背景
			 */
			getTabHeaderBackground(): string | object;

			/**
			 * 获取标签行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标签行背景
			 */
			getTabHeaderBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取标签行分割线颜色
			 * @return {color} 颜色值
			 */
			getTabHeaderLineColor(): string;

			/**
			 * 获取标签行分割线宽度
			 * @return {Number} 线宽
			 */
			getTabHeaderLineSize(): number;

			/**
			 * 获取标签背景，可以是颜色或者图片等
			 * @return {Object} 标签背景
			 */
			getTabBackground(): string | object;

			/**
			 * 获取标签背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标签背景
			 */
			getTabBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下的标签背景，可以是颜色或者图片等
			 * @return {Object} 标签背景
			 */
			getHoverTabBackground(): string | object;

			/**
			 * 获取 Hover 状态下标签背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标签背景
			 */
			getHoverTabBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下的标签背景，可以是颜色或者图片等
			 * @return {Object} 标签背景
			 */
			getActiveTabBackground(): string | object;

			/**
			 * 获取 Active 状态下标签背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标签背景
			 */
			getActiveTabBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取拖拽状态的标签背景，可以是颜色或者图片等
			 * @return {Object} 标签背景
			 */
			getMoveTabBackground(): string | object;

			/**
			 * 获取拖拽状态下标签背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标签背景
			 */
			getMoveTabBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 根据子组件的状态，获取相应的标签背景 Drawable 对象；可重写自定义
			 * @param {ht.ui.View} view 子组件
			 * @return {ht.ui.drawable.Drawable} 标签背景
			 */
			getCurrentTabBackgroundDrawable(view: ht.ui.View): ht.ui.drawable.Drawable;

			/**
			 * 返回子组件对应的标签图标 Drawable 对象；可重写自定义
			 * @param {ht.ui.View} view 子组件
			 * @return {ht.ui.drawable.Drawable} 标签图标
			 */
			getIconDrawable(view: ht.ui.View): ht.ui.drawable.Drawable;

			/**
			 * 调整 translate 以显示参数指定子组件标签
			 * @param {ht.ui.View} view 子组件
			 */
			makeVisible(view: ht.ui.View): void;

			/**
			 * 获取拖拽过程中插入提示线的背景，可以是颜色或者图片等
			 * @return {Object} 提示线背景
			 */
			getInsertLine(): string | object;

			/**
			 * 获取拖拽过程中插入提示线背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 提示线背景
			 */
			getInsertLineDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getActiveView(): ht.ui.View;

			/**
			 * 获取选中的子组件的下标
			 * @return {Number} 子组件下标
			 */
			getActiveViewIndex(): number;

			/**
			 * 设置标签是否可拖拽调整位置，默认为 true
			 * @param {Boolean} movable 是否可拖拽调整位置
			 */
			setMovable(movable: boolean): void;

			/**
			 * 设置标签高度
			 * @param {Number} height 标签高度
			 */
			setTabHeight(height: number): void;

			/**
			 * 设置标签之间的距离
			 * @param {Number} gap 标签之间的距离
			 */
			setTabGap(gap: number): void;

			/**
			 * 设置统一的标签宽度
			 * @param {Number} width 宽度值
			 */
			setTabWidth(width: number): void;

			/**
			 * 设置标签顶部到 tabHeader(标签行) 顶部的空白距离
			 * @param {Number} gap 距离值
			 */
			setTabGapTop(gap: number): void;

			/**
			 * 设置标签的位置
			 * @param {String} position 标签位置，可选值：'left'|'right'|'top'|'bottom'|'left-vertical'|'right-vertical'，默认为 'top'
			 */
			setTabPosition(position: string): void;

			/**
			 * 设置标签文字字体
			 * @param {String} font 标签文字字体，如 '12px Arial'
			 */
			setTitleFont(font: string): void;

			/**
			 * 设置标签文字左右两侧的间距
			 * @param {Number} padding 间距值
			 */
			setTabPadding(padding: number): void;

			/**
			 * 设置正常状态下标签文字的颜色
			 * @param {color} color 颜色值
			 */
			setTitleColor(color: string): void;

			/**
			 * 设置 Hover 状态下标签文字的颜色
			 * @param {color} color 颜色值
			 */
			setHoverTitleColor(color: string): void;

			/**
			 * 设置 Active 状态下标签文字的颜色
			 * @param {color} color 颜色值
			 */
			setActiveTitleColor(color: string): void;

			/**
			 * 设置 Move 状态下标签文字的颜色
			 * @param {color} color 颜色值
			 */
			setMoveTitleColor(color: string): void;

			/**
			 * 设置标签中图标的宽度，默认为 16
			 * @param {Number} width 图标宽度
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置标签中图标的高度，默认为 16
			 * @param {Number} height 图标高度
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置标签图标和文字之间的距离，默认为 4
			 * @param {Number} gap 图标和文字之间的距离
			 */
			setIconTitleGap(gap: number): void;

			/**
			 * 设置自动调整 translate 以显示选中的子组件标签
			 * @param {Boolean} autoMakeVisible 是否自动调整 translate 以显示选中的子组件标签
			 */
			setAutoMakeVisible(autoMakeVisible: boolean): void;

			/**
			 * 设置是否自动隐藏关闭按钮
			 * @param {Boolean} autoHide 是否自动隐藏关闭按钮
			 */
			setAutoHideCloseIcon(autoHide: boolean): void;

			/**
			 * 设置标签中的关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setCloseIcon(icon: string | object): void;

			/**
			 * 设置标签中关闭图标的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 closeIcon 转换
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的标签中的关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setHoverCloseIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态下的标签中关闭图标的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 hoverCloseIcon 转换
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setHoverCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的标签中的关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setActiveCloseIcon(icon: string | object): void;

			/**
			 * 设置 active 状态下的标签中关闭图标的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 activeCloseIcon 转换
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setActiveCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置标签中关闭图标尺寸
			 * @param {Number} size 关闭图标的尺寸
			 */
			setCloseIconSize(size: number): void;

			/**
			 * 设置关闭图标的水平中心坐标
			 * @param {Number} x 水平中心坐标；如果小于 0，表示在右侧固定像素位置；如果大于 1，表示在左侧固定像素位置；如果在 0 - 1 之间，表示百分比
			 */
			setCloseIconX(x: number): void;

			/**
			 * 设置关闭图标的垂直中心坐标
			 * @param {Number} y 垂直中心坐标；如果小于 0，表示在底部固定像素位置；如果大于 1，表示在顶部固定像素位置；如果在 0 - 1 之间，表示百分比
			 */
			setCloseIconY(y: number): void;

			/**
			 * 设置标签行背景，可以是颜色或者图片等
			 * @param {Object} background 标签行背景
			 */
			setTabHeaderBackground(background: string | object): void;

			/**
			 * 设置标签行背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 tableHeaderBackground 转换
			 * @param {ht.ui.drawable.Drawable} drawable 标签行背景
			 */
			setTabHeaderBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置标签行分割线颜色
			 * @param {color} color 颜色值
			 */
			setTabHeaderLineColor(color: string): void;

			/**
			 * 设置标签行分割线宽度
			 * @param {Number} size 线宽
			 */
			setTabHeaderLineSize(size: number): void;

			/**
			 * 设置标签背景，可以是颜色或者图片等
			 * @param {Object} background 标签背景
			 */
			setTabBackground(background: string | object): void;

			/**
			 * 设置标签背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 tabBackground 转换
			 * @param {ht.ui.drawable.Drawable} drawable 标签背景
			 */
			setTabBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下的标签背景，可以是颜色或者图片等
			 * @param {Object} background 标签背景
			 */
			setHoverTabBackground(background: string | object): void;

			/**
			 * 设置 Hover 状态下标签背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 hoverTabBackground 转换
			 * @param {ht.ui.drawable.Drawable} drawable 标签背景
			 */
			setHoverTabBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下的标签背景，可以是颜色或者图片等
			 * @param {Object} background 标签背景
			 */
			setActiveTabBackground(background: string | object): void;

			/**
			 * 设置 Active 状态下标签背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 activeTabBackground 转换
			 * @param {ht.ui.drawable.Drawable} drawable 标签背景
			 */
			setActiveTabBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置拖拽状态的标签背景，可以是颜色或者图片等
			 * @param {Object} background 标签背景
			 */
			setMoveTabBackground(background: string | object): void;

			/**
			 * 设置拖拽状态下标签背景的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 moveTabBackground 转换
			 * @param {ht.ui.drawable.Drawable} drawable 标签背景
			 */
			setMoveTabBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置拖拽过程中插入提示线的背景，可以是颜色或者图片等
			 * @param {Object} insertLine 提示线背景
			 */
			setInsertLine(insertLine: string | object): void;

			/**
			 * 设置拖拽过程中插入提示线的 Drawable 对象；组件渲染时优先使用此 Drawable 对象，如果为空，再用 insertLine 转换
			 * @param {ht.ui.drawable.Drawable} drawable 提示线背景
			 */
			setInsertLineDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 根据下标设置选中的子组件
			 * @param {Number} index 子组件下标
			 */
			setActiveViewIndex(index: number): void;

			/**
			 * 设置选中的子组件
			 * @param {ht.ui.View} view 子组件实例
			 */
			setActiveView(view: ht.ui.View): void;

			/**
			 * 选中指定子组件的前一个子组件
			 * @param {ht.ui.View} view 子组件
			 */
			selectPrevious(view: ht.ui.View): void;

			/**
			 * 选中指定子组件的下一个子组件
			 * @param {ht.ui.View} view 子组件
			 */
			selectNext(view: ht.ui.View): void;

			/**
			 * 是否自动调整 translate 以显示选中的子组件标签
			 * @return {Boolean} 是否自动调整 translate 以显示选中的子组件标签
			 */
			isAutoMakeVisible(): boolean;

			/**
			 * 判断子组件是否可以被关闭
			 * @param {ht.ui.View} view 子组件
			 * @return {Boolean} 是否可被关闭
			 */
			isClosable(view: ht.ui.View): boolean;

			/**
			 * 是否自动隐藏关闭按钮；如果为 true，只有鼠标移动到标签页上时才显示关闭按钮
			 * @return {Boolean} 是否自动隐藏关闭按钮
			 */
			isAutoHideCloseIcon(): boolean;

			/**
			 * 关闭标签页；将子组件从容器中删除并选中前一个子组件
			 * @param {ht.ui.View} view 子组件
			 */
			closeTab(view: ht.ui.View): void;

			/**
			 * 获取鼠标事件下的标签信息
			 * @param {Event} event 事件对象
			 * @return {Object} 标签信息，格式为：{closeRect: closeRect, view: view, rect: rect};
			 */
			getTabInfoAt(event: MouseEvent | TouchEvent): {
				closeRect: {
					x: number,
					y: number,
					width: number,
					height: number
				},
				view: ht.ui.View,
				rect: {
					x: number,
					y: number,
					width: number,
					height: number
				}
			};

			/**
			 * 绘制标签行背景
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 */
			drawTabHeaderBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number): void;

			/**
			 * 绘制标签背景
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {ht.ui.View} child 子组件
			 */
			drawTabBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number, child: ht.ui.View): void;

			/**
			 * 绘制标签图标
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {ht.ui.View} child 子组件
			 */
			drawTabIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number, child: ht.ui.View): void;

			/**
			 * 绘制垂直标签(left-vertical|right-vertical)图标
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.ui.drawable.Drawable} iconDrawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {Number} iconWidth 图标宽度
			 * @param {Number} iconHeight 图标高度
			 * @param {Number} startY 图标起点 y 坐标
			 * @param {String} tabPosition 标签头位置
			 * @param {ht.ui.View} child 子组件
			 */
			drawVerticalTabIcon(g: CanvasRenderingContext2D, iconDrawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number, iconWidth: number, iconHeight: number, startY: number, tabPosition: string, child: ht.ui.View): void;

			/**
			 * 绘制标签文本
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} text 文本内容
			 * @param {String} font 文字字体
			 * @param {color} color 文字颜色
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {ht.ui.View} child 子组件
			 */
			drawTabTitle(g: CanvasRenderingContext2D, text: string, font: string, color: string, x: number, y: number, w: number, h: number, child: ht.ui.View): void;

			/**
			 * 绘制垂直标签(left-vertical|right-vertical)文本
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} text 文本内容
			 * @param {String} font 文字字体
			 * @param {color} color 文字颜色
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {Number} textWidth 文本宽度
			 * @param {Number} startY 文字起点 y 坐标
			 * @param {String} tabPosition 标签头位置
			 * @param {ht.ui.View} child 子组件
			 */
			drawVerticalTabTitle(g: CanvasRenderingContext2D, text: string, font: string, color: string, x: number, y: number, w: number, h: number, textWidth: number, startY: number, tabPosition: string, child: ht.ui.View): void;

			/**
			 * 绘制插入提示线
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 */
			drawInsertLine(drawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number): void;

			/**
			 * 绘制关闭图标
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制区域的 x 坐标
			 * @param {Number} y 绘制区域的 y 坐标
			 * @param {Number} w 绘制区域的宽度
			 * @param {Number} h 绘制区域的高度
			 * @param {ht.ui.View} child 子组件
			 */
			drawCloseIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, w: number, h: number, child: ht.ui.View): void;

			/**
			 * 设置工具按钮图标的宽度
			 * @param {Number} width
			 */
			setToolWidth(width: number): void;

			/**
			 * 获取工具按钮图标的宽度
			 * @return {Number}
			 */
			getToolWidth(): number;

			/**
			 * 设置工具按钮图标的高度
			 * @param {Number} height
			 */
			setToolHeight(height: number): void;

			/**
			 * 获取工具按钮图标的高度
			 * @return {Number}
			 */
			getToolHeight(): number;

			/**
			 * 设置工具按钮图标之间的距离
			 * @param {Number} gap
			 */
			setToolGap(gap: number): void;

			/**
			 * 获取工具按钮图标之间的距离
			 * @return {Number}
			 */
			getToolGap(): number;

			/**
			 * 设置工具按钮图标左侧的空白距离(到标题文字的距离)
			 * @param {Number} gap
			 */
			setToolMarginLeft(gap: number): void;

			/**
			 * 获取工具按钮图标左侧的空白距离(到标题文字的距离)
			 * @return {Number}
			 */
			getToolMarginLeft(): number;

			/**
			 * 设置关闭按钮图标左侧的空白距离(到标题文字的距离)
			 * @param {Number} gap
			 */
			setCloseIconMarginLeft(gap: number): void;

			/**
			 * 获取关闭按钮图标左侧的空白距离(到标题文字的距离)
			 * @return {Number}
			 */
			getCloseIconMarginLeft(): number;
		}

		/**
		 * 网格布局将布局空间划分为单元格矩阵(横向固定单元格数量，每个单元格宽度自适应；纵向固定每个单元格的高度，单元格数量自适应)，子组件可以指定起始单元格以及横向和纵向的跨度
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * var btn = new ht.ui.Button({ text: 'Button' });
		 * var gridLayout = new ht.ui.GridLayout();
		 * gridLayout.addView(btn, {
		 *      gridX: 1,
		 *      gridY: 1,
		 *      colspan: 4,
		 *      rowspan: 2
		 * });
		 * gridLayout.addToDOM();
		 */
		export class GridLayout extends ViewGroup {
			/**
			 * 是否启用了自动流动布局
			 * @return {Boolean}
			 */
			isAutoFlow(): boolean;

			/**
			 * 设置是否启用自动流动布局
			 * @param {Boolean} autoFlow 如果为 true 则 gridY 无法手动指定，而是在和其他子组件无重叠的情况下自动上移寻找合适的位置
			 */
			setAutoFlow(autoFlow: boolean): void;

			/**
			 * 设置横向单元格的数量
			 * @param {Number} count
			 */
			setColumnCount(count: number): void;

			/**
			 * 获取横向单元格的数量
			 * @return {Number}
			 */
			getColumnCount(): number;

			/**
			 * 设置单元格的纵向高度
			 * @param {Number} height
			 */
			setGridHeight(height: number): void;

			/**
			 * 获取单元格的纵向高度
			 * @return {Number}
			 */
			getGridHeight(): number;

			/**
			 * 设置单元格之间的空白距离
			 * @param {Number} gap
			 */
			setGridGap(gap: number): void;

			/**
			 * 获取单元格之间的空白距离
			 * @return {Number}
			 */
			getGridGap(): number;
		}

		/**
		 * 此类用于配合 SplitLayout 和 TabLayout 实现 dock 任意停靠功能
		 * @param {ht.ui.SplitLayout} [splitLayout] 属性配置对象
		 * @constructor
		 * @example
		 * // 正常创建和初始化 SplitLayout 和 TabLayout 对象
		 * var splitLayout = new ht.ui.SplitLayout();
		 * var tabLayout = new ht.ui.TabLayout();
		 * tabLayout.addView(new ht.ui.Button());
		 * tabLayout.addView(new ht.ui.TextField());
		 * tabLayout.addView(new ht.ui.Button());
		 * splitLayout.addView(tabLayout, {region: 'first'})
		 * 
		 * // 在 SplitLayout 布局器对象上启用 dock
		 * new ht.ui.DockManager(splitLayout);
		 */
		export class DockManager {
			constructor(splitLayout: ht.ui.SplitLayout);

			/**
			 * 派发属性变化事件
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			firePropertyChange(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 派发属性变化事件，{firePropertyChange} 的缩写
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 增加属性事件变化监听函数
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 增加属性事件变化监听函数，{addPropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除属性事件变化监听器
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 删除属性事件变化监听器，{removePropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			ump(listener: (event: object) => void, scope?: object): void;

			/**
			 * 绑定 SplitLayout 布局器并在此布局器上启用 dock 功能
			 * @param {ht.ui.SplitLayout} splitLayout
			 */
			setViewGroup(splitLayout: ht.ui.SplitLayout): void;

			/**
			 * 获取绑定的 SplitLayout 布局器对象
			 * @return {ht.ui.SplitLayout}
			 */
			getViewGroup(): ht.ui.SplitLayout;

			/**
			 * 设置拖拽提示遮罩的背景颜色
			 * @param {color} color 背景颜色，如 '#ff0000'
			 */
			setMaskBackground(color: string): void;

			/**
			 * 获取拖拽提示遮罩的背景颜色
			 * @return {color}
			 */
			getMaskBackground(): string;

			/**
			 * 设置拖拽到根容器时提示遮罩的背景颜色
			 * @param {color} color 背景颜色，如 '#ff0000'
			 */
			setRootMaskBackground(color: string): void;

			/**
			 * 获取拖拽到根容器时提示遮罩的背景颜色
			 * @return {color}
			 */
			getRootMaskBackground(): string;

			/**
			 * 设置拖拽插入线的颜色
			 * @param {color} color 颜色，如 '#ff0000'
			 */
			setInsertLineColor(color: string): void;

			/**
			 * 获取拖拽插入线的颜色
			 * @return {color}
			 */
			getInsertLineColor(): string;

			/**
			 * 设置拖拽到根容器时的点击范围
			 * @param {int} size
			 */
			setRootHitSize(size: number): void;

			/**
			 * 获取拖拽到根容器时的点击范围
			 * @return {int}
			 */
			getRootHitSize(): number;
		}

		/**
		 * 面板容器；允许在内容区域放置一个子组件并在顶部提供一个标题栏
		 * 使用此容器需要注意，不要再用 addView 增加子组件，而是使用 setContentView
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中演示了将按钮放置在面板中
		 * var btn1 = new ht.ui.Button();
		 * btn1.setText('button1');
		 * var panel = new ht.ui.Panel();
		 * panel.setContentView(btn1, { marginTop: 10 });
		 */
		export class Panel extends ViewGroup {
			/**
			 * 获取标题文本
			 * @return {String} 标题文本
			 */
			getTitle(): string;

			/**
			 * 获取标题文本字体
			 * @return {String} 标题文本字体
			 */
			getTitleFont(): string;

			/**
			 * 获取正常状态下标题文本颜色
			 * @return {color} 颜色值
			 */
			getTitleColor(): string;

			/**
			 * 获取 Hover 状态下标题文本颜色
			 * @return {color} 颜色值
			 */
			getHoverTitleColor(): string;

			/**
			 * 获取 Active 状态下标题文本颜色
			 * @return {color} 颜色值
			 */
			getActiveTitleColor(): string;

			/**
			 * 根据标题栏状态，返回相应的颜色(normalTitleColor 或 hoverTitleColor 或 activeTitleColor)；可重写自定义
			 * @param {String} [state] 状态，如果未指定，使用 panel.getHeaderState()
			 * @return {color} 颜色值
			 */
			getCurrentTitleColor(state?: string): string;

			/**
			 * 获取标题栏图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIcon(): string | object;

			/**
			 * 获取标题栏图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取标题栏图标宽度
			 * @return {Number} 图标宽度
			 */
			getIconWidth(): number;

			/**
			 * 获取标题栏图标高度
			 * @return {Number} 图标高度
			 */
			getIconHeight(): number;

			/**
			 * 获取标题栏图文字和图标之间的距离
			 * @return {Number} 间距值
			 */
			getIconTitleGap(): number;

			/**
			 * 获取标题栏的工具按钮
			 * @return {Array} 工具按钮数组，格式为：[{icon: 'icon', onClick: function(e) {} }, {icon: 'icon1', onClick: function(e) {} }]
			 */
			getTools(): Array<object>;

			/**
			 * 获取标题栏工具按钮的位置
			 * @return {String} 工具按钮位置，值为 left|right
			 */
			getToolsPosition(): string;

			/**
			 * 获取标题栏工具按钮宽度
			 * @return {Number} 宽度值
			 */
			getToolWidth(): number;

			/**
			 * 获取标题栏工具按钮高度
			 * @return {Number} 高度值
			 */
			getToolHeight(): number;

			/**
			 * 获取标题栏工具按钮之间的距离
			 * @return {Number} 间距值
			 */
			getToolGap(): number;

			/**
			 * 判断面板是否处于展开状态
			 * @return {Boolean} 面板是否展开
			 */
			isExpanded(): boolean;

			/**
			 * 获取面板中的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getContentView(): ht.ui.View;

			/**
			 * 判断面板是否可合并；如果为 true，在工具按钮中显示展开合并按钮
			 * @return {Boolean} 是否可展开合并
			 */
			isCollapsable(): boolean;

			/**
			 * 获取展开合并按钮在工具按钮组中的显示顺序
			 * @return {Number} 显示顺序
			 */
			getCollapseToolIndex(): number;

			/**
			 * 获取正常状态下展开图标，可以是颜色或者图片等
			 * @return {Object} 展开图标
			 */
			getExpandIcon(): string | object;

			/**
			 * 获取正常状态下展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开图标
			 */
			getExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下展开图标，可以是颜色或者图片等
			 * @return {Object} 展开图标
			 */
			getHoverExpandIcon(): string | object;

			/**
			 * 获取 Hover 状态下展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开图标
			 */
			getHoverExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下展开图标，可以是颜色或者图片等
			 * @return {Object} 展开图标
			 */
			getActiveExpandIcon(): string | object;

			/**
			 * 获取 Active 状态下展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 展开图标
			 */
			getActiveExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取正常状态下合并图标，可以是颜色或者图片等
			 * @return {Object} 合并图标
			 */
			getCollapseIcon(): string | object;

			/**
			 * 获取正常状态下合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 合并图标
			 */
			getCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下合并图标，可以是颜色或者图片等
			 * @return {Object} 合并图标
			 */
			getHoverCollapseIcon(): string | object;

			/**
			 * 获取 Hover 状态下合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 合并图标
			 */
			getHoverCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下合并图标，可以是颜色或者图片等
			 * @return {Object} 合并图标
			 */
			getActiveCollapseIcon(): string | object;

			/**
			 * 获取 Active 状态下合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 合并图标
			 */
			getActiveCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断标题栏是否可见
			 * @return {Boolean} 是否可见
			 */
			isHeaderVisible(): boolean;

			/**
			 * 获取标题栏高度
			 * @return {Number} 标题栏高度
			 */
			getHeaderHeight(): number;

			/**
			 * 获取标题栏左侧内边距
			 * @return {Number} 左侧内边距
			 */
			getHeaderPaddingLeft(): number;

			/**
			 * 获取标题栏右侧内边距
			 * @return {Number} 右侧内边距
			 */
			getHeaderPaddingRight(): number;

			/**
			 * 获取标题栏状态
			 * @return {String} 标题栏状态，值可能为：'normal'|'hover'|'active'
			 */
			getHeaderState(): string;

			/**
			 * 获取正常状态下标题栏背景，可以是颜色或者图片等
			 * @return {Object} 标题栏背景
			 */
			getHeaderBackground(): string | object;

			/**
			 * 获取正常状态下标题栏背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标题栏背景
			 */
			getHeaderBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下标题栏背景，可以是颜色或者图片等
			 * @return {Object} 标题栏背景
			 */
			getHoverHeaderBackground(): string | object;

			/**
			 * 获取 Hover 状态下标题栏背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标题栏背景
			 */
			getHoverHeaderBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下标题栏背景，可以是颜色或者图片等
			 * @return {Object} 标题栏背景
			 */
			getActiveHeaderBackground(): string | object;

			/**
			 * 获取 Active 状态下标题栏背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 标题栏背景
			 */
			getActiveHeaderBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 绘制工具按钮
			 * @param {Object} tool 按钮配置 json
			 * @param {Number} toolIndex 按钮顺序
			 * @param {Number} x 绘制范围的 x 坐标
			 * @param {Number} y 绘制范围的 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawTool(tool: object, toolIndex: number, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制标题栏图标
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围的 x 坐标
			 * @param {Number} y 绘制范围的 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制标题栏背景
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围的 x 坐标
			 * @param {Number} y 绘制范围的 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawHeaderBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制标题栏文字
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} text 文字内容
			 * @param {String} font 文字字体
			 * @param {color} color 文字颜色
			 * @param {Number} x 绘制范围的 x 坐标
			 * @param {Number} y 绘制范围的 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawTitle(g: CanvasRenderingContext2D, text: string, font: string, color: string, x: number, y: number, width: number, height: number): void;

			/**
			 * 判断是否点击中标题栏
			 * @param {Event} event 事件对象
			 * @return {Boolean} 是否点击中分隔条
			 */
			headerHitTest(event: object): boolean;

			/**
			 * 获取工具按钮的顺序
			 * @param {Object} tool 工具按钮配置 json
			 * @return {Number} 显示顺序
			 */
			getToolIndex(tool: object): number;

			/**
			 * 获取事件对象下的工具按钮
			 * @param {Event} event 事件对象
			 * @return {Object} 工具按钮配置 json
			 */
			getToolAt(event: object): object;

			/**
			 * 增加工具按钮
			 * @param {Object} tool 工具按钮配置 json
			 * @param {Number} [index] 显示顺序
			 */
			addTool(tool: object, index?: number): void;

			/**
			 * 删除指定下标的工具按钮
			 * @param {Number} index 工具按钮的下标
			 */
			removeToolAt(index: number): void;

			/**
			 * 设置标题文本
			 * @param {String} title 标题文本
			 */
			setTitle(title: string): void;

			/**
			 * 设置标题文本字体
			 * @param {String} font 标题文本字体，如 '12px Arial'
			 */
			setTitleFont(font: string): void;

			/**
			 * 设置正常状态下标题文本颜色
			 * @param {color} color 颜色值
			 */
			setTitleColor(color: string): void;

			/**
			 * 设置 Hover 状态下标题文本颜色
			 * @param {color} color 颜色值
			 */
			setHoverTitleColor(color: string): void;

			/**
			 * 设置 Active 状态下标题文本颜色
			 * @param {color} color 颜色值
			 */
			setActiveTitleColor(color: string): void;

			/**
			 * 设置标题栏图标
			 * @param {Object} icon 图标，可以是颜色或者图片等
			 */
			setIcon(icon: string | object): void;

			/**
			 * 设置标题栏图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置标题栏图标宽度
			 * @param {Number} width 图标宽度
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置标题栏图标高度
			 * @param {Number} height 图标高度
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置标题栏图文字和图标之间的距离
			 * @param {Number} gap 间距值
			 */
			setIconTitleGap(gap: number): void;

			/**
			 * 设置标题栏的工具按钮
			 * @param {Array} 工具按钮数组
			 * @example
			 *  panel.setTools([{
			 *       icon: 'roundNormal',
			 *       hoverIcon: 'roundHover',
			 *       activeIcon: 'roundActive',
			 *       onClick: function(event) {
			 *           console.log('click tool', event);
			 *       }
			 *   }]);
			 * @param tools 
			 */
			setTools(tools: Array<object>): void;

			/**
			 * 设置标题栏工具按钮的位置
			 * @param {String} position 工具按钮位置，值为：left|right
			 */
			setToolsPosition(position: string): void;

			/**
			 * 设置标题栏工具按钮宽度
			 * @param {Number} width 宽度值
			 */
			setToolWidth(width: number): void;

			/**
			 * 设置标题栏工具按钮高度
			 * @param {Number} height 高度值
			 */
			setToolHeight(height: number): void;

			/**
			 * 设置标题栏工具按钮之间的距离
			 * @param {Number} gap 间距值
			 */
			setToolGap(gap: number): void;

			/**
			 * 设置面板展开合并状态
			 * @param {Boolean} expanded 面板是否展开
			 */
			setExpanded(expanded: boolean): void;

			/**
			 * 设置面板中的子组件
			 * @param {ht.ui.View} view 子组件
			 * @param {Object} [layoutParams] 布局参数；可通过 childView.setLayoutPrams({...}) 提前设置并省略此参数
			 */
			setContentView(view: ht.ui.View, layoutParams?: object): void;

			/**
			 * 设置面板是否可合并
			 * @param {Boolean} collapsable 是否可展开合并；如果为 true，在工具按钮组中显示展开合并按钮
			 */
			setCollapsable(collapsable: boolean): void;

			/**
			 * 设置展开合并按钮在工具按钮组中的显示顺序
			 * @param {Number} index 显示顺序
			 */
			setCollapseToolIndex(index: number): void;

			/**
			 * 设置正常状态下展开图标
			 * @param {Object} icon 展开图标，可以是颜色或者图片等
			 */
			setExpandIcon(icon: string | object): void;

			/**
			 * 设置正常状态下展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 展开图标
			 */
			setExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下展开图标
			 * @param {Object} icon 展开图标，可以是颜色或者图片等
			 */
			setHoverExpandIcon(icon: string | object): void;

			/**
			 * 设置 Hover 状态下展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 展开图标
			 */
			setHoverExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下展开图标
			 * @param {Object} icon 展开图标，可以是颜色或者图片等
			 */
			setActiveExpandIcon(icon: string | object): void;

			/**
			 * 设置 Active 状态下展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 展开图标
			 */
			setActiveExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置正常状态下合并图标
			 * @param {Object} icon 合并图标，可以是颜色或者图片等
			 */
			setCollapseIcon(icon: string | object): void;

			/**
			 * 设置正常状态下合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 合并图标
			 */
			setCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下合并图标
			 * @param {Object} icon 合并图标，可以是颜色或者图片等
			 */
			setHoverCollapseIcon(icon: string | object): void;

			/**
			 * 设置 Hover 状态下合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 合并图标
			 */
			setHoverCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下合并图标
			 * @param {Object} icon 合并图标，可以是颜色或者图片等
			 */
			setActiveCollapseIcon(icon: string | object): void;

			/**
			 * 设置 Active 状态下合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 合并图标
			 */
			setActiveCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置标题栏是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setHeaderVisible(visible: boolean): void;

			/**
			 * 设置标题栏高度
			 * @param {Number} height 标题栏高度
			 */
			setHeaderHeight(height: number): void;

			/**
			 * 设置标题栏左侧内边距
			 * @param {Number} paddingLeft 左侧内边距
			 */
			setHeaderPaddingLeft(paddingLeft: number): void;

			/**
			 * 设置标题栏右侧内边距
			 * @param {Number} paddingRight 右侧内边距
			 */
			setHeaderPaddingRight(paddingRight: number): void;

			/**
			 * 设置标题栏状态
			 * @param {String} state 标题栏状态，可选值为：'normal'|'hover'|'active'
			 */
			setHeaderState(state: string): void;

			/**
			 * 设置正常状态下标题栏背景
			 * @param {Object} background 标题栏背景，可以是颜色或者图片等
			 */
			setHeaderBackground(background: string | object): void;

			/**
			 * 设置正常状态下标题栏背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 标题栏背景
			 */
			setHeaderBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下标题栏背景
			 * @param {Object} background 标题栏背景，可以是颜色或者图片等
			 */
			setHoverHeaderBackground(background: string | object): void;

			/**
			 * 设置 Hover 状态下标题栏背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 标题栏背景
			 */
			setHoverHeaderBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下标题栏背景
			 * @param {Object} background 标题栏背景，可以是颜色或者图片等
			 */
			setActiveHeaderBackground(background: string | object): void;

			/**
			 * 设置 Active 状态下标题栏背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 标题栏背景
			 */
			setActiveHeaderBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取内容组件到面板边缘的距离；如果是数字，说明四边使用相同的距离；如果是数组，则格式为：[上边距离, 右边距离, 下边距离, 左边距离]
			 * @return {Number|Array}
			 */
			getContentPadding(): number | Array<number>;

			/**
			 * 设置内容组件到面板边缘的距离；如果是数字，说明四边使用相同的距离；如果是数组，则格式为：[上边距离, 右边距离, 下边距离, 左边距离]
			 * @param {Number|Array} contentPadding
			 */
			setContentPadding(contentPadding: number | Array<number>): void;
		}

		/**
		 * 对话框组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.Panel}
		 * @example
		 * var btn1 = new ht.ui.Button();
		 * btn1.setText('button1');
		 * var dialog = new ht.ui.Dialog();
		 * dialog.setContentView(btn1, { marginTop: 10 });
		 * dialog.setWidth(600);
		 * dialog.setHeight(300);
		 * var center = dialog.getCenterPosition();
		 * dialog.show(center.x, center.y);
		 */
		export class Dialog extends Panel {
			/**
			 * 判断是否是模态对话框
			 * @return {Boolean} 是否为模态对话框
			 */
			isModal(): boolean;

			/**
			 * 判断是否可拖拽边缘调整对话框尺寸
			 * @return {Boolean} 是否为模态对话框
			 */
			isResizable(): boolean;

			/**
			 * 判断对话框是否可见
			 * @return {Boolean} 是否可见
			 */
			isVisible(): boolean;

			/**
			 * 获取遮罩背景；这个值被设置到遮罩 div 的 background 样式上，因此可以使用所有 CSS 支持的 background 类型
			 * @return {String} 遮罩背景
			 */
			getMaskBackground(): string;

			/**
			 * 获取 resize 时提示边框颜色
			 * @return {color} 颜色值
			 */
			getResizeBorderColor(): string;

			/**
			 * 判断面板是否可关闭；如果为 true，在工具按钮中显示关闭按钮
			 * @return {Boolean} 是否可关闭
			 */
			isClosable(): boolean;

			/**
			 * 获取关闭按钮在工具按钮组中的显示顺序
			 * @return {Number} 显示顺序
			 */
			getCloseToolIndex(): number;

			/**
			 * 获取正常状态下关闭图标，可以是颜色或者图片等
			 * @return {Object} 关闭图标
			 */
			getCloseIcon(): string | object;

			/**
			 * 获取正常状态下关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下关闭图标，可以是颜色或者图片等
			 * @return {Object} 关闭图标
			 */
			getHoverCloseIcon(): string | object;

			/**
			 * 获取 Hover 状态下关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getHoverCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下关闭图标，可以是颜色或者图片等
			 * @return {Object} 关闭图标
			 */
			getActiveCloseIcon(): string | object;

			/**
			 * 获取 Active 状态下关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getActiveCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断面板是否处于最大化状态
			 * @return {Boolean} 面板是否最大化
			 */
			isMaximized(): boolean;

			/**
			 * 判断面板是否可最大化；如果为 true，在工具按钮中显示最大化按钮
			 * @return {Boolean} 是否可最大化
			 */
			isMaximizable(): boolean;

			/**
			 * 获取最大化按钮在工具按钮组中的显示顺序
			 * @return {Number} 显示顺序
			 */
			getMaximizeToolIndex(): number;

			/**
			 * 获取正常状态下最大化图标，可以是颜色或者图片等
			 * @return {Object} 最大化图标
			 */
			getMaximizeIcon(): string | object;

			/**
			 * 获取正常状态下最大化图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 最大化图标
			 */
			getMaximizeIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下最大化图标，可以是颜色或者图片等
			 * @return {Object} 最大化图标
			 */
			getHoverMaximizeIcon(): string | object;

			/**
			 * 获取 Hover 状态下最大化图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 最大化图标
			 */
			getHoverMaximizeIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下最大化图标，可以是颜色或者图片等
			 * @return {Object} 最大化图标
			 */
			getActiveMaximizeIcon(): string | object;

			/**
			 * 获取 Active 状态下最大化图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 最大化图标
			 */
			getActiveMaximizeIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取正常状态下恢复图标，可以是颜色或者图片等
			 * @return {Object} 恢复图标
			 */
			getRestoreIcon(): string | object;

			/**
			 * 获取正常状态下恢复图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 恢复图标
			 */
			getRestoreIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Hover 状态下恢复图标，可以是颜色或者图片等
			 * @return {Object} 恢复图标
			 */
			getHoverRestoreIcon(): string | object;

			/**
			 * 获取 Hover 状态下恢复图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 恢复图标
			 */
			getHoverRestoreIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 Active 状态下恢复图标，可以是颜色或者图片等
			 * @return {Object} 恢复图标
			 */
			getActiveRestoreIcon(): string | object;

			/**
			 * 获取 Active 状态下恢复图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 恢复图标
			 */
			getActiveRestoreIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取底栏高度
			 * @return {Number} 高度值
			 */
			getFooterHeight(): number;

			/**
			 * 获取底栏背景，可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getFooterBackground(): string | object;

			/**
			 * 获取底栏背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getFooterBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取底栏中的按钮数组
			 * @return {Array} 按钮数组，格式为：[{icon: 'icon', onClick: function(e) {} }, {icon: 'icon1', onClick: function(e) {} }]
			 */
			getButtons(): Array<object>;

			/**
			 * 获取底栏按钮之间的距离
			 * @return {Number} 间距值
			 */
			getButtonGap(): number;

			/**
			 * 获取底栏按钮的水平对齐方式
			 * @return {String} 对齐方式，值可能为：'left'|'center'|'right'
			 */
			getButtonAlign(): string;

			/**
			 * 获取底栏按钮的垂直对齐方式
			 * @return {String} 对齐方式，值可能为：'top'|'middle'|'bottom'
			 */
			getButtonVAlign(): string;

			/**
			 * 获取底栏左侧内边距
			 * @return {String} 底栏左侧内边距
			 */
			getFooterPaddingLeft(): string;

			/**
			 * 获取底栏右侧内边距
			 * @return {String} 底栏右侧内边距
			 */
			getFooterPaddingRight(): string;

			/**
			 * 获取事件对象下的 resize 区域
			 * @param {Event} e 事件对象
			 * @return {String} resize 区域名称，值可能为：'east'|'west'|'south'|'southwest'|'southeast'
			 */
			getResizeDivAt(e: object): string;

			/**
			 * 获取底栏按钮的宽度，默认返回 preferredSize.width，可重写自定义
			 * @param {ht.ui.Button} button 按钮对象
			 * @return {Number} 宽度值
			 */
			getButtonWidth(button: ht.ui.Button): number;

			/**
			 * 获取底栏按钮的高度，默认返回 preferredSize.height，可重写自定义
			 * @param {ht.ui.Button} button 按钮对象
			 * @return {Number} 高度值
			 */
			getButtonHeight(button: ht.ui.Button): number;

			/**
			 * 增加底栏按钮
			 * @param {Object} button 按钮配置 json
			 * @param {Number} [index] 显示顺序
			 */
			addButton(button: object, index?: number): void;

			/**
			 * 删除指定下标的底栏按钮
			 * @param {Number} index 底栏按钮的下标
			 */
			removeButtonAt(index: number): void;

			/**
			 * 绘制底栏背景
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围的 x 坐标
			 * @param {Number} y 绘制范围的 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawFooterBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 显示对话框
			 * @param {Number} [x] x 坐标
			 * @param {Number} [y] y 坐标
			 * @example
			 * // 对话框显示在屏幕中心
			 * dialog.setWidth(600);
			 * dialog.setHeight(300);
			 * var center = dialog.getCenterPosition();
			 * dialog.show(center.x, center.y);
			 */
			show(x?: number, y?: number): void;

			/**
			 * 隐藏对话框
			 */
			hide(): void;

			/**
			 * 根据屏幕大小和对话框本身宽高计算出显示在中心时的坐标并返回
			 * @return {Object} 坐标值
			 */
			getCenterPosition(): {
				x: number,
				y: number
			};

			/**
			 * 设置是否是模态对话框
			 * @param {Boolean} modal 是否为模态对话框
			 */
			setModal(modal: boolean): void;

			/**
			 * 设置是否可拖拽边缘调整对话框尺寸
			 * @param {Boolean} resizable 是否为模态对话框
			 */
			setResizable(resizable: boolean): void;

			/**
			 * 设置遮罩背景
			 * @param {String} background 遮罩背景；这个值被设置到遮罩 div 的 background 样式上，因此可以使用所有 CSS 支持的 background 类型
			 */
			setMaskBackground(background: string): void;

			/**
			 * 设置 resize 时提示边框颜色
			 * @param {color} color 颜色值
			 */
			setResizeBorderColor(color: string): void;

			/**
			 * 设置面板是否可关闭
			 * @param {Boolean} closable 是否可关闭；如果为 true，在工具按钮中显示关闭按钮
			 */
			setClosable(closable: boolean): void;

			/**
			 * 设置关闭按钮在工具按钮组中的显示顺序
			 * @param {Number} index 显示顺序
			 */
			setCloseToolIndex(index: number): void;

			/**
			 * 设置正常状态下关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setCloseIcon(icon: string | object): void;

			/**
			 * 设置正常状态下关闭图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setHoverCloseIcon(icon: string | object): void;

			/**
			 * 设置 Hover 状态下关闭图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setHoverCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setActiveCloseIcon(icon: string | object): void;

			/**
			 * 设置 Active 状态下关闭图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setActiveCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置面板是否处于最大化状态
			 * @param {Boolean} maximized 面板是否最大化
			 */
			setMaximized(maximized: boolean): void;

			/**
			 * 设置面板是否可最大化
			 * @param {Boolean} maximizable 是否可最大化；如果为 true，在工具按钮中显示最大化按钮
			 */
			setMaximizable(maximizable: boolean): void;

			/**
			 * 设置最大化按钮在工具按钮组中的显示顺序
			 * @param {Number} index 显示顺序
			 */
			setMaximizeToolIndex(index: number): void;

			/**
			 * 设置正常状态下最大化图标
			 * @param {Object} icon 最大化图标，可以是颜色或者图片等
			 */
			setMaximizeIcon(icon: string | object): void;

			/**
			 * 设置正常状态下最大化图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 最大化图标
			 */
			setMaximizeIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下最大化图标
			 * @param {Object} icon 最大化图标，可以是颜色或者图片等
			 */
			setHoverMaximizeIcon(icon: string | object): void;

			/**
			 * 设置 Hover 状态下最大化图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 最大化图标
			 */
			setHoverMaximizeIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下最大化图标
			 * @param {Object} icon 最大化图标，可以是颜色或者图片等
			 */
			setActiveMaximizeIcon(icon: string | object): void;

			/**
			 * 设置 Active 状态下最大化图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 最大化图标
			 */
			setActiveMaximizeIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置正常状态下恢复图标
			 * @param {Object} icon 恢复图标，可以是颜色或者图片等
			 */
			setRestoreIcon(icon: string | object): void;

			/**
			 * 设置正常状态下恢复图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 恢复图标
			 */
			setRestoreIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Hover 状态下恢复图标
			 * @param {Object} icon 恢复图标，可以是颜色或者图片等
			 */
			setHoverRestoreIcon(icon: string | object): void;

			/**
			 * 设置 Hover 状态下恢复图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 恢复图标
			 */
			setHoverRestoreIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 Active 状态下恢复图标，可以是颜色或者图片等
			 * @param {Object} icon 恢复图标
			 */
			setActiveRestoreIcon(icon: string | object): void;

			/**
			 * 设置 Active 状态下恢复图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 恢复图标
			 */
			setActiveRestoreIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置底栏高度
			 * @param {Number} height 高度值
			 */
			setFooterHeight(height: number): void;

			/**
			 * 设置底栏背景
			 * @param {Object} 底栏背景，可以是颜色或者图片等
			 */
			setFooterBackground(background: string | object): void;

			/**
			 * 设置底栏背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 底栏背景
			 */
			setFooterBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置底栏中的按钮数组
			 * @param {Array} buttons 按钮数组
			 * @example
			 * dialog.setButtons([{
			 *       // 这里可配置所有按钮属性，如 text、textColor 等
			 *       icon: 'roundNormal',
			 *       hoverIcon: 'roundHover',
			 *       activeIcon: 'roundActive',
			 *       onClick: function(event) {
			 *           console.log('click tool', event);
			 *       }
			 *   }]);
			 */
			setButtons(buttons: Array<object>): void;

			/**
			 * 设置底栏按钮之间的距离
			 * @param {Number} gap 间距值
			 */
			setButtonGap(gap: number): void;

			/**
			 * 设置底栏按钮的水平对齐方式
			 * @param {String} align 对齐方式，可选值为：'left'|'center'|'right'
			 */
			setButtonAlign(align: string): void;

			/**
			 * 设置底栏按钮的垂直对齐方式
			 * @param {String} vAlign 对齐方式，可选值为：'top'|'middle'|'bottom'
			 */
			setButtonVAlign(vAlign: string): void;

			/**
			 * 设置底栏左侧内边距
			 * @param {Number} paddingLeft 底栏左侧内边距
			 */
			setFooterPaddingLeft(paddingLeft: number): void;

			/**
			 * 设置底栏右侧内边距
			 * @param {Number} paddingRight 底栏右侧内边距
			 */
			setFooterPaddingRight(paddingRight: number): void;

			/**
			 * 设置对话框是否可见；不要调用此函数，如果要显示对话框用 show 函数(但是可以通过监听 visible 属性变化来处理对话框显示和隐藏事件)
			 * @param {Boolean} visible
			 */
			setVisible(visible: boolean): void;

			/**
			 * 获取对话框是否固定在页面中心
			 * @return {Boolean}
			 */
			isFixToCenter(): boolean;

			/**
			 * 设置对话框是否固定在页面中心
			 * @param {Boolean} fixToCenter
			 */
			setFixToCenter(fixToCenter: boolean): void;

			/**
			 * 获取对话框底部按钮的首选宽度
			 * @return {Number}
			 */
			getButtonPrefWidth(): number;

			/**
			 * 设置对话框底部按钮的首选宽度
			 * @param {Number} width
			 */
			setButtonPrefWidth(width: number): void;

			/**
			 * 获取对话框底部按钮的首选高度
			 * @return {Number}
			 */
			getButtonPrefHeight(): number;

			/**
			 * 设置对话框底部按钮的首选高度
			 * @param {Number} height
			 */
			setButtonPrefHeight(height: number): void;

			/**
			 * 判断对话框是否会自动按照首选大小调整自身尺寸
			 * @return {Boolean}
			 */
			isAutoResize(): boolean;

			/**
			 * 设置对话框是否自动按照首选大小调整自身尺寸
			 * @param {Boolean} autoResize
			 */
			setAutoResize(autoResize: boolean): void;
		}

		/**
		 * 此布局器将子组件沿着水平或垂直方向排布并提供自动换行列的功能
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 */
		export class FlowLayout extends ViewGroup {
			/**
			 * 获取子组件布局的方向
			 * @return {String} 方向
			 */
			getDirection(): string;

			/**
			 * 设置子组件布局的方向
			 * @param {String} direction 方向，值为：
			 * leftToRight: 从左到右
			 * rightToLeft: 从右到左
			 * topToDown: 从上到下
			 * bottomToUp: 从下到上
			 */
			setDirection(direction: string): void;
		}

		/**
		 * 按钮、标签等组件的的基类，从 ht.ui.View 继承，提供了图标和文字的显示功能
		 * 样式属性(不含从父类继承)：icon, iconStretch, iconDrawable, iconWidth, iconHeight, iconTextGap, text, textColor, textFont, hTextPosition, vTextPosition, align, multilineTextAlign, vAlign, toolTip, badge
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class ButtonBase extends View {
			/**
			 * 获取图标拉伸方式
			 * @return {String} 图标拉伸方式
			 */
			getIconStretch(): string;

			/**
			 * 获取图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIcon(): string | object;

			/**
			 * 获取图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取图标的宽度
			 * @return {Number} 图标宽度
			 */
			getIconWidth(): number;

			/**
			 * 获取图标的高度
			 * @return {Number} 图标高度
			 */
			getIconHeight(): number;

			/**
			 * 获取图标和文字之间的间距
			 * @return {Number} 间距值
			 */
			getIconTextGap(): number;

			/**
			 * 获取文字内容
			 * @return {String} 文字内容
			 */
			getText(): string;

			/**
			 * 获取文字颜色
			 * @return {color} 文字颜色
			 */
			getTextColor(): string;

			/**
			 * 获取文字字体
			 * @return {String} 文字字体
			 */
			getTextFont(): string;

			/**
			 * 获取文字在水平方向相对于图标的位置，默认值为 'right'
			 * @return {String} 位置，可选值为 'left'|'right'|'center'
			 */
			getHTextPosition(): string;

			/**
			 * 获取文字在垂直方向相对于图标的位置，默认值为 'middle'
			 * @return {String} 位置，可选值为 'top'|'bottom'|'middle'
			 */
			getVTextPosition(): string;

			/**
			 * 获取文字和图标在按钮水平方向的整体对齐方式，默认为 'center'
			 * @return {String} 对齐方式，可选值为 'left'|'right'|'center' 
			 */
			getAlign(): string;

			/**
			 * 获取多行文本中每行文字的对齐方式
			 * @return {String} 对齐方式，可选值为 'left'|'right'|'center'
			 */
			getMultilineTextAlign(): string;

			/**
			 * 获取文字和图标在按钮垂直方向的整体对齐方式，默认为 'middle'
			 * @return {String} 对齐方式，可选值为 'top'|'bottom'|'middle'
			 */
			getVAlign(): string;

			/**
			 * 返回计算出来的文本尺寸，可重写返回自定义的尺寸
			 * @return {Object} 尺寸对象，格式为 { width: width, height: height }
			 */
			getTextSize(): {
				width: number,
				height: number
			};

			/**
			 * 绘制文本
			 * @param {String} text 文本内容
			 * @param {String} font 字体
			 * @param {color} color 文字颜色
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawText(text: string, font: string, color: string, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制图标
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 计算文本尺寸
			 * @return {Object} 文本尺寸
			 */
			figureTextSize(): {
				width: number,
				height: number
			};

			/**
			 * 判断是否点击中按钮，可重写此函数实现特殊形状按钮的交互
			 * @param {Event} event 事件对象
			 */
			hitTest(event: object): void;

			/**
			 * 设置图标拉伸方式
			 * @param {String|null} icon 图标拉伸方式，可选值为：'fill'|'uniform'|'centerUniform'|'center'|null(等同于 centerUniform)
			 */
			setIconStretch(stretch: string | null): void;

			/**
			 * 设置图标，可以是颜色或者图片等
			 * @param {Object} icon 图标，可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setIcon(icon: string | object): void;

			/**
			 * 设置图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置图标的宽度
			 * @param {Number} width 图标宽度
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置图标的高度
			 * @param {Number} height 图标高度
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置图标和文字之间的间距
			 * @param {Number} gap 间距值
			 */
			setIconTextGap(gap: number): void;

			/**
			 * 设置文字内容
			 * @param {String} text 文字内容
			 */
			setText(text: string): void;

			/**
			 * 设置文字颜色
			 * @param {color} color 文字颜色
			 */
			setTextColor(color: string): void;

			/**
			 * 设置文字字体
			 * @param {String} font 文字字体
			 */
			setTextFont(font: string): void;

			/**
			 * 设置文字在水平方向相对于图标的位置，默认值为 'right'
			 * @param {String} position 位置，可选值为 'left'|'right'|'center'
			 */
			setHTextPosition(position: string): void;

			/**
			 * 设置文字在垂直方向相对于图标的位置，默认值为 'middle'
			 * @param {String} position 位置，可选值为 'top'|'bottom'|'middle'
			 */
			setVTextPosition(position: string): void;

			/**
			 * 设置文字和图标在按钮水平方向的整体对齐方式，默认为 'center'
			 * @param {String} align 对齐方式，可选值为 'left'|'right'|'center'
			 */
			setAlign(align: string): void;

			/**
			 * 设置多行文本中每行文字的对齐方式
			 * @param {String} align 对齐方式，可选值为 'left'|'right'|'center'
			 */
			setMultilineTextAlign(align: string): void;

			/**
			 * 设置文字和图标在按钮垂直方向的整体对齐方式，默认为 'middle'
			 * @param {String} vAlign 对齐方式，可选值为 'top'|'bottom'|'middle'
			 */
			setVAlign(vAlign: string): void;

			/**
			 * 设置工具提示文本内容
			 * @param {String} toolTip 工具提示文本内容
			 */
			setToolTip(toolTip: string): void;

			/**
			 * 获取 badge 信息
			 * @return {String|Object} badge 信息
			 */
			getBadge(): string | object;

			/**
			 * 设置 badge 信息
			 * @param {String|Object} badge badge 信息，值为字符串时被作为 badge 文字；也可以指定一个对象：{ text: '1', css: { borderRadius: '10px' } }，其中 text 属性为 badge 文字提示，css 属性为 CSS 样式(背景、边框、位置等)
			 */
			setBadge(badge: string | object): void;
		}

		/**
		 * 按钮类，从 ht.ui.ButtonBase 继承；
		 * 此组件对 background、textColor、icon 提供了额外的 hover、active 状态支持
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ButtonBase}
		 */
		export class Button extends ButtonBase {
			/**
			 * 获取 hover 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverIcon(): string | object;

			/**
			 * 获取 active 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveIcon(): string | object;

			/**
			 * 获取 disabled 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getDisabledIcon(): string | object;

			/**
			 * 获取 hover 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 disabled 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getDisabledIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取图标的 Drawable 对象；此函数根据当前按钮的状态(normal、hover、active、disabled) 返回相应的 Drawable，如：hover 状态下返回 getHoverIconDrawable()
			 * @param {String} [state] 状态，如果未指定，使用 button.getState()
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCurrentIconDrawable(state?: string): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getHoverTextColor(): string;

			/**
			 * 获取 active 状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getActiveTextColor(): string;

			/**
			 * 获取 disabled 状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getDisabledTextColor(): string;

			/**
			 * 获取文字颜色；此函数根据当前按钮的状态(normal、hover、active、disabled) 返回相应的文本颜色，如：hover 状态下返回 getHoverTextColor()
			 * @param {String} [state] 状态，如果未指定，使用 button.getState()
			 * @return {color} 文字颜色
			 */
			getCurrentTextColor(state?: string): string;

			/**
			 * 获取 hover 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverBackground(): string | object;

			/**
			 * 获取 active 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getActiveBackground(): string | object;

			/**
			 * 获取 disabled 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getDisabledBackground(): string | object;

			/**
			 * 获取 hover 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getActiveBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 disabled 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getDisabledBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取背景的 Drawable 对象；此函数根据当前按钮的状态(normal、hover、active、disabled) 返回相应的背景，如：hover 状态下返回 getHoverBackgroundDrawable()
			 * @param {String} [state] 状态，如果未指定，使用 button.getState()
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getCurrentBackgroundDrawable(state?: string): ht.ui.drawable.Drawable;

			/**
			 * 获取按钮状态
			 * @return {String} 按钮状态，值可能为：'normal'|'hover'|'active'
			 */
			getState(): string;

			/**
			 * 设置按钮状态
			 * @param {String} state 按钮状态，可选值为：'normal'|'hover'|'active'
			 */
			setState(state: string): void;

			/**
			 * 设置 hover 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setHoverIcon(icon: string | object): void;

			/**
			 * 设置 active 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setActiveIcon(icon: string | object): void;

			/**
			 * 设置 disabled 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setDisabledIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 disabled 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDisabledIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setHoverTextColor(color: string): void;

			/**
			 * 设置 active 状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setActiveTextColor(color: string): void;

			/**
			 * 设置 disabled 状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setDisabledTextColor(color: string): void;

			/**
			 * 设置 hover 状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setHoverBackground(background: string | object): void;

			/**
			 * 设置 active 状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setActiveBackground(background: string | object): void;

			/**
			 * 设置 disabled 状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setDisabledBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setActiveBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 disabled 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setDisabledBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 点击时是否根据像素点判断
			 * @return {Boolean}
			 */
			isPixelPerfect(): boolean;

			/**
			 * 设置点击时是否根据像素点判断
			 * @param {Boolean} pixelPerfect 如果为 true，只有点击的位置有像素点时才被认为点击中
			 */
			setPixelPerfect(pixelPerfect: boolean): void;

			/**
			 * 获取 hover 状态下的边框
			 * @return {ht.ui.border.Border} 组件边框
			 */
			getHoverBorder(): ht.ui.border.Border;

			/**
			 * 设置 hover 状态下的边框
			 * @param {ht.ui.border.Border} border 组件边框
			 */
			setHoverBorder(border: ht.ui.border.Border): void;

			/**
			 * 获取 active 状态下的边框
			 * @return {ht.ui.border.Border} 组件边框
			 */
			getActiveBorder(): ht.ui.border.Border;

			/**
			 * 设置 active 状态下的边框
			 * @param {ht.ui.border.Border} border 组件边框
			 */
			setActiveBorder(border: ht.ui.border.Border): void;

			/**
			 * 获取 disabled 状态下的边框
			 * @return {ht.ui.border.Border} 组件边框
			 */
			getDisabledBorder(): ht.ui.border.Border;

			/**
			 * 设置 disabled 状态下的边框
			 * @param {ht.ui.border.Border} border 组件边框
			 */
			setDisabledBorder(border: ht.ui.border.Border): void;
		}

		/**
		 * 链接按钮类，从 ht.ui.Button 继承；修改了按钮默认样式属性以便看起来更像超链接，并且为文本增加了下划线
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.Button}
		 */
		export class LinkButton extends Button {

		}

		/**
		 * 下拉菜单按钮组件，点击时可显示下拉菜单
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.Button}
		 */
		export class MenuButton extends Button {
			/**
			 * 获取下拉图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getDropDownIcon(): string | object;

			/**
			 * 获取下拉图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getDropDownIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置下拉图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setDropDownIcon(icon: string | object): void;

			/**
			 * 设置下拉图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDropDownIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hover 状态的下拉图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverDropDownIcon(): string | object;

			/**
			 * 获取 hover 状态的下拉图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverDropDownIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hover 状态的下拉图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverDropDownIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的下拉图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverDropDownIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的下拉图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveDropDownIcon(): string | object;

			/**
			 * 获取 active 状态的下拉图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveDropDownIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的下拉图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setActiveDropDownIcon(icon: string | object): void;

			/**
			 * 设置 active 状态的下拉图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveDropDownIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 disabled 状态的下拉图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getDisabledDropDownIcon(): string | object;

			/**
			 * 获取 disabled 状态的下拉图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getDisabledDropDownIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 disabled 状态的下拉图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setDisabledDropDownIcon(icon: string | object): void;

			/**
			 * 设置 disabled 状态的下拉图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDisabledDropDownIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取下拉图标的宽度
			 * @return {Number} 宽度值
			 */
			getDropDownIconWidth(): number;

			/**
			 * 设置下拉图标的宽度
			 * @param {Number} width 宽度值
			 */
			setDropDownIconWidth(width: number): void;

			/**
			 * 获取下拉图标的高度
			 * @return {Number} 高度值
			 */
			getDropDownIconHeight(): number;

			/**
			 * 设置下拉图标的高度
			 * @param {Number} height 高度值
			 */
			setDropDownIconHeight(height: number): void;

			/**
			 * 获取菜单内容
			 * @return {Array} 菜单内容
			 */
			getItems(): Array<object>;

			/**
			 * 设置菜单内容
			 * @param {Array} items 菜单内容，与 ht.ui.ContextMenu 的 items 格式保持一致
			 */
			setItems(items: Array<object>): void;

			/**
			 * 获取下拉菜单
			 * @return {ht.ui.ContextMenu} 下拉菜单
			 */
			getDropDownMenu(): ht.ui.ContextMenu;

			/**
			 * 判断下拉菜单是否处于打开状态
			 * @return {Boolean} 是否处于打开状态
			 */
			isOpened(): boolean;

			/**
			 * 打开下拉菜单
			 */
			open(): void;

			/**
			 * 关闭下拉菜单
			 */
			close(): void;

			/**
			 * 切换下拉菜单状态(如果处于关闭状态将其打开；如果处于打开状态则将其关闭)
			 */
			toggle(): void;
		}

		/**
		 * 开关按钮类，从 ht.ui.Button 继承
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.Button}
		 */
		export class ToggleButton extends Button {
			/**
			 * 获取正常选中状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectIcon(): string | object;

			/**
			 * 获取 hover 选中状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectHoverIcon(): string | object;

			/**
			 * 获取 active 选中状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectActiveIcon(): string | object;

			/**
			 * 获取 disabled 选中状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectDisabledIcon(): string | object;

			/**
			 * 获取正常选中状态下图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 选中状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectHoverIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 选中状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectActiveIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 disabled 选中状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectDisabledIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取正常选中状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getSelectTextColor(): string;

			/**
			 * 获取 hover 选中状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getSelectHoverTextColor(): string;

			/**
			 * 获取 active 选中状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getSelectActiveTextColor(): string;

			/**
			 * 获取 active 选中状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getSelectDisabledTextColor(): string;

			/**
			 * 获取正常选中状态下边框
			 * @return {ht.ui.border.Border}
			 */
			getSelectBorder(): ht.ui.border.Border;

			/**
			 * 获取 hover 选中状态下边框
			 * @return {ht.ui.border.Border}
			 */
			getSelectHoverBorder(): ht.ui.border.Border;

			/**
			 * 获取 active 选中状态下边框
			 * @return {ht.ui.border.Border}
			 */
			getSelectActiveBorder(): ht.ui.border.Border;

			/**
			 * 获取 active 选中状态下边框
			 * @return {ht.ui.border.Border}
			 */
			getSelectDisabledBorder(): ht.ui.border.Border;

			/**
			 * 获取正常选中状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectBackground(): string | object;

			/**
			 * 获取 hover 选中状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectHoverBackground(): string | object;

			/**
			 * 获取 active 选中状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectActiveBackground(): string | object;

			/**
			 * 获取 disabled 选中状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectDisabledBackground(): string | object;

			/**
			 * 获取正常选中状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 选中状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectHoverBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 选中状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectActiveBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 disabled 选中状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectDisabledBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取单选控制器
			 * @return {ht.ui.Radios} 单选控制器
			 */
			getRadios(): ht.ui.Radios;

			/**
			 * 获取组件在表单中的名称
			 * @return {String} 名称
			 */
			getFormDataName(): string;

			/**
			 * 获取组件在表单中的值
			 * @return {Object} 值
			 */
			getFormDataValue(): any;

			/**
			 * 获取影响表单值的属性映射表；这些属性发生变化会使表单工具重新从此组件取值
			 * @return {Object} 属性映射表
			 */
			getFormDataProperties(): object;

			/**
			 * 判断组件是否处于选中状态
			 * @return {Boolean} 是否选中
			 */
			isSelected(): boolean;

			/**
			 * 设置组件选中状态
			 * @param {Boolean} selected 是否选中
			 */
			setSelected(selected: boolean): void;

			/**
			 * 设置正常选中状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setSelectIcon(icon: string | object): void;

			/**
			 * 设置 hover 选中状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setSelectHoverIcon(icon: string | object): void;

			/**
			 * 设置 active 选中状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setSelectActiveIcon(icon: string | object): void;

			/**
			 * 设置 disabled 选中状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setSelectDisabledIcon(icon: string | object): void;

			/**
			 * 设置正常选中状态下图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 选中状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectHoverIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 选中状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectActiveIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 disabled 选中状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectDisabledIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置正常选中状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setSelectTextColor(color: string): void;

			/**
			 * 设置 hover 选中状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setSelectHoverTextColor(color: string): void;

			/**
			 * 设置 active 选中状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setSelectActiveTextColor(color: string): void;

			/**
			 * 设置 disabled 选中状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setSelectDisabledTextColor(color: string): void;

			/**
			 * 设置正常选中状态下边框
			 * @param {ht.ui.border.Border} border
			 */
			setSelectBorder(border: ht.ui.border.Border): void;

			/**
			 * 设置 hover 选中状态下边框
			 * @param {ht.ui.border.Border} border
			 */
			setSelectHoverBorder(border: ht.ui.border.Border): void;

			/**
			 * 设置 active 选中状态下边框
			 * @param {ht.ui.border.Border} border
			 */
			setSelectActiveBorder(border: ht.ui.border.Border): void;

			/**
			 * 设置 disabled 选中状态下边框
			 * @param {ht.ui.border.Border} border
			 */
			setSelectDisabledBorder(border: ht.ui.border.Border): void;

			/**
			 * 设置正常选中状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setSelectBackground(background: string | object): void;

			/**
			 * 设置 hover 选中状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setSelectHoverBackground(background: string | object): void;

			/**
			 * 设置 active 选中状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setSelectActiveBackground(background: string | object): void;

			/**
			 * 设置 disabled 选中状态下的背景
			 * @param {Object} background 背景；可以是颜色或者图片等
			 */
			setSelectDisabledBackground(background: string | object): void;

			/**
			 * 设置正常选中状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 选中状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectHoverBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 选中状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectActiveBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 disabled 选中状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectDisabledBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置单选控制器
			 * @param {ht.ui.Radios} radios 单选控制器
			 */
			setRadios(radios: ht.ui.Radios): void;

			/**
			 * 设置组件在表单中的名称
			 * @param {String} name 名称
			 */
			setFormDataName(name: string): void;
		}

		/**
		 * 此类用于配合单选按钮实现选中互斥功能
		 * @constructor
		 * @example
		 * var radioButton1, radioButton2, radioButton3;
		 * 
		 * // init radioButton1, radioButton2, radioButton3
		 * 
		 * var radios = new ht.ui.Radios();
		 * radios.add(radioButton1);
		 * radios.add(radioButton2);
		 * radios.add(radioButton3);
		 * radios.addPropertyChangeListener(function(e) {
		 * 		if (e.property === 'selectedButton') {
		 *   		console.log(radios.getSelectedButton());
		 * 		}
		 * });
		 */
		export class Radios {
			/**
			 * 派发属性变化事件
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			firePropertyChange(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 派发属性变化事件，{@link ht.ui.Radios#firePropertyChange firePropertyChange} 的缩写
			 * @param  {String} property    属性名
			 * @param  {Object} oldValue    属性变化之前的值
			 * @param  {Object} newValue    属性变化之后的值
			 * @param  {function} [compareFunc] 比较函数，用于比较新值和旧值是否一致，如果一致则不会派发事件
			 * @return {Boolean}             事件是否派发成功
			 */
			fp(property: string, oldValue: any, newValue: any, compareFunc?: (oldValue: any, newValue: any) => boolean): boolean;

			/**
			 * 增加属性事件变化监听函数
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			addPropertyChangeListener(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 增加属性事件变化监听函数，{@link ht.ui.Radios#addPropertyChangeListener addPropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 * @param {Boolean} [ahead] 是否将当前监听器插入到监听器列表开头
			 */
			mp(listener: (event: object) => void, scope?: object, ahead?: boolean): void;

			/**
			 * 删除属性事件变化监听器
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			removePropertyChangeListener(listener: (event: object) => void, scope?: object): void;

			/**
			 * 删除属性事件变化监听器，{@link ht.ui.Radios#removePropertyChangeListener removePropertyChangeListener} 的缩写
			 * @param {function} listener 监听器函数
			 * @param {Object} [scope]    函数域
			 */
			ump(listener: (event: object) => void, scope?: object): void;

			/**
			 * 增加按钮
			 * @param {ht.ui.ToggleButton} button 按钮
			 */
			add(button: ht.ui.ToggleButton): void;

			/**
			 * 移除按钮
			 * @param {ht.ui.ToggleButton} button 按钮
			 */
			remove(button: ht.ui.ToggleButton): void;

			/**
			 * 清除内部所有的按钮
			 */
			clear(): void;

			/**
			 * 获取选中的按钮
			 * @return {ht.ui.ToggleButton} 选中的按钮
			 */
			getSelectedButton(): ht.ui.ToggleButton;

			/**
			 * 获取所有被管理的按钮
			 * @return {Array} 按钮数组
			 */
			getButtons(): Array<ht.ui.ToggleButton>;

			/**
			 * 单选框是否可置空；如果为 false，表示必须选中一个单选框
			 * @return {Boolean}
			 */
			isEmptiable(): boolean;

			/**
			 * 设置单选框是否可置空；如果为 false，表示必须选中一个单选框
			 * @param {Boolean} emptiable 是否可置空
			 */
			setEmptiable(emptiable: boolean): void;
		}

		/**
		 * 复选框组件
		 * 样式属性(不含从父类继承)：value
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ToggleButton}
		 */
		export class CheckBox extends ToggleButton {
			/**
			 * 获取组件值；此值可以放置业务属性
			 * @return {Object} 组件值
			 */
			getValue(): any;

			/**
			 * 设置组件值
			 * @param {Object} value 组件值；此值可以放置业务属性
			 */
			setValue(value: any): void;
		}

		/**
		 * 单选框组件；如果要实现一组单选按钮选中状态互斥的功能，请配合 {@link ht.ui.Radios Radios} 一起使用 
		 * 样式属性(不含从父类继承)：value
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ToggleButton}
		 */
		export class RadioButton extends ToggleButton {
			/**
			 * 获取组件值；此值可以放置业务属性
			 * @return {Object} 组件值
			 */
			getValue(): any;

			/**
			 * 设置组件值
			 * @param {Object} value 组件值；此值可以放置业务属性
			 */
			setValue(value: any): void;
		}

		/**
		 * 标签组件
		 * @param {String|Object} [text] 标签文本内容或者属性配置对象
		 * @constructor
		 * @extends {ht.ui.ButtonBase}
		 */
		export class Label extends ButtonBase {
			constructor(text?: string | object);
		}

		/**
		 * 右键菜单组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 * @example
		 * contextMenu = new ht.ui.ContextMenu();
		 * contextMenu.setItems([
		 *     {
		 *         label: 'Edit',
		 *         suffix: 'Custom Suffix', // 在 Label 右侧显示一段文字
		 *         items: [
		 *             {
		 *                 label: 'Edit in this window'
		 *             },
		 *             {
		 *                label: 'Edit in new window'
		 *             }
		 *         ]
		 *     },
		 *     {
		 *         label: 'Cut',
		 *         disabled: true
		 *     },
		 *     {
		 *         label: 'Copy',
		 *         icon: 'res/copy.png',
		 *         disabled: function(item) { // disabled 属性可以绑定函数
		 *         		return false;
		 *         }
		 *     },
		 *     {
		 *         label: 'Paste'
		 *     },
		 *     {
		 *         label: 'Delete'
		 *     },
		 *     {
		 *         type: '-', // 分割线
		 *     },
		 *     {
		 *         label: 'Quit',
		 *         items: [
		 *             {
		 *                 label: 'Normal',
		 *                 type: 'radio',
		 *                 groupId: 1
		 *             },
		 *             {
		 *                label: 'Force',
		 *                 type: 'radio',
		 *                 groupId: 1
		 *             }
		 *         ]
		 *     }
		 * ]);
		 * contextMenu.addToDOM(document.body);
		 */
		export class ContextMenu extends View {
			/**
			 * 获取菜单配置 json
			 * @return {Array} json
			 * @return  
			 */
			getItems(): Array<object>;

			/**
			 * 获取菜单项行高
			 * @param {Object} item 菜单项
			 * @return {Number} 高度
			 */
			getRowHeight(item: object): number;

			/**
			 * 判断菜单是否可见
			 * @return {Boolean} 是否可见
			 */
			isVisible(): boolean;

			/**
			 * 获取可见过滤器函数；此函数用于过滤菜单项是否可见
			 * @return {Function} 过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;;

			/**
			 * 获取菜单内容到左侧边缘的间距；注意与 padding 的区别：padding 会影响 hover 背景宽度，而 gapLeft 不会
			 * @return {Number} 间距值
			 */
			getGapLeft(): number;

			/**
			 * 获取菜单内容到右侧边缘的间距；注意与 padding 的区别：padding 会影响 hover 背景宽度，而 gapRight 不会
			 * @return {Number} 间距值
			 */
			getGapRight(): number;

			/**
			 * 获取 hover 状态下的菜单项背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下的菜单项背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取处于 hover 状态的菜单项
			 * @return {Object} 菜单项
			 */
			getHoverMenuItem(): object;

			/**
			 * 获取菜单调用者
			 * @return {ht.ui.View} 菜单调用者
			 */
			getInvoker(): ht.ui.View | HTMLElement;

			/**
			 * 获取菜单底部到页面底部的最小距离
			 * @return {Number} 距离值
			 */
			getBottomMargin(): number;

			/**
			 * 判断是否启用快捷键
			 * @return {Boolean} 是否启用快捷键
			 */
			isShortcutEnabled(): boolean;

			/**
			 * 获取分割线颜色
			 * @return {color} 颜色值
			 */
			getSeparatorColor(): string;

			/**
			 * 获取分割线高度
			 * @return {Number} 高度值
			 */
			getSeparatorSize(): number;

			/**
			 * 获取菜单项前缀的宽度；前缀用来显示复选框、单选框
			 * @return {Number} 宽度值
			 */
			getPrefixWidth(): number;

			/**
			 * 获取菜单项前缀右侧的预留空白区域宽度
			 * @return {Number} 宽度值
			 */
			getPrefixGapRight(): number;

			/**
			 * 获取菜单项中图标的宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 获取菜单项中图标右侧的预留空白区域的宽度
			 * @return {Number} 宽度值
			 */
			getIconGapRight(): number;

			/**
			 * 获取菜单项中文字字体
			 * @return {String} 字体
			 */
			getLabelFont(): string;

			/**
			 * 获取菜单项中文字颜色
			 * @return {color} 颜色
			 */
			getLabelColor(): string;

			/**
			 * 获取被禁用菜单项的文字颜色
			 * @return {color} 颜色
			 */
			getDisabledColor(): string;

			/**
			 * 获取 hover 状态菜单项的文字颜色
			 * @return {color} 颜色
			 */
			getHoverLabelColor(): string;

			/**
			 * 获取菜单项中文字右侧的预留空白区域的宽度
			 * @return {Number} 宽度值
			 */
			getLabelGapRight(): number;

			/**
			 * 菜单项中文字是否左侧对齐；如果为 true，即使菜单项没有图标，文字也会跳过图标区域，与其它菜单项的文字左对齐
			 * @return {Boolean} 文字左侧是否对齐
			 */
			isLabelLeftAligned(): boolean;

			/**
			 * 获取菜单项后缀右侧预留空白区域的宽度；后缀用来在 Label 右侧显示一段文字，如快捷键提示
			 * @return {Number} 宽度值
			 */
			getSuffixGapRight(): number;

			/**
			 * 获取子菜单指示符图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIndicatorIcon(): string | object;

			/**
			 * 获取子菜单指示符图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIndicatorIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取子菜单指示符图标的宽度
			 * @return {Number} 宽度值
			 */
			getIndicatorWidth(): number;

			/**
			 * 获取子菜单指示符图标的颜色
			 * @return {color} 颜色值
			 */
			getIndicatorColor(): string;

			/**
			 * 获取 hover 状态下子菜单指示符图标的颜色
			 * @return {color} 颜色值
			 */
			getHoverIndicatorColor(): string;

			/**
			 * 获取选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOnIcon(): string | object;

			/**
			 * 获取选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOnIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOffIcon(): string | object;

			/**
			 * 获取非选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOffIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 根据文本内容查找菜单项
			 * @param {String} label 文本内容
			 * @return {Object} 菜单项
			 */
			findItemByLabel(label: string): object;

			/**
			 * 选中一个菜单项(针对单选或多选菜单项)
			 * @param {Object} item 菜单项
			 */
			selectItem(item: object): void;

			/**
			 * 绘制菜单项的背景
			 * @param {ht.ui.drawable.Drawable} drawable 绘制对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 * @param {HTMLCanvasElement} canvas 画布
			 */
			drawRowBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, item: object, canvas: HTMLCanvasElement): void;

			/**
			 * 绘制分隔条
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {color} color 颜色值
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 */
			drawSeparator(g: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number, item: object): void;

			/**
			 * 绘制菜单项的前缀
			 * @param {ht.ui.drawable.Drawable} drawable 绘制对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 * @param {HTMLCanvasElement} canvas 画布
			 */
			drawPrefix(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, item: object, canvas: HTMLCanvasElement): void;

			/**
			 * 绘制菜单项的后缀文字
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} text 后缀文本
			 * @param {String} font 字体
			 * @param {color} color 颜色
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {String} align 文本的水平对齐方式
			 * @param {String} vAlign 文本的垂直对齐方式
			 * @param {Object} item 菜单项
			 */
			drawSuffix(g: CanvasRenderingContext2D, text: string, font: string, color: string, x: number, y: number, width: number, height: number, align: string, vAlign: string, item: object): void;

			/**
			 * 绘制菜单项的图标
			 * @param {ht.ui.drawable.Drawable} drawable 绘制对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 * @param {HTMLCanvasElement} canvas 画布
			 */
			drawIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, item: object, canvas: HTMLCanvasElement): void;

			/**
			 * 绘制菜单项的文本
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} label 文本
			 * @param {String} font 字体
			 * @param {color} color 颜色
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {String} align 文本的水平对齐方式
			 * @param {String} vAlign 文本的垂直对齐方式
			 * @param {Object} item 菜单项
			 */
			drawLabel(g: CanvasRenderingContext2D, label: string, font: string, color: string, x: number, y: number, width: number, height: number, align: string, vAlign: string, item: object): void;

			/**
			 * 绘制子菜单指示符图标
			 * @param {ht.ui.drawable.Drawable} drawable 绘制对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 * @param {HTMLCanvasElement} canvas 画布
			 */
			drawIndicatorIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, item: object, canvas: HTMLCanvasElement): void;

			/**
			 * 显示菜单
			 * @param {Number} x 菜单 x 坐标
			 * @param {Number} y 菜单 y 坐标
			 */
			show(x: number, y: number): void;

			/**
			 * 隐藏菜单
			 */
			hide(): void;

			/**
			 * 彻底销毁菜单，包括删除 DOM 对象、注销全局键盘事件监听、全局鼠标事件监听等
			 */
			dispose(): void;

			/**
			 * 设置菜单配置 json
			 * @param {Array} items 配置json
			 */
			setItems(items: Array<object>): void;

			/**
			 * 设置菜单项行高
			 * @param {Number} height 行高
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置可见过滤器函数；此函数用于过滤菜单项是否可见
			 * @param {Function} visibleFunc 过滤器函数
			 */
			setVisibleFunc(visibleFunc: (data: ht.Data) => boolean): void;

			/**
			 * 设置菜单内容到左侧边缘的间距；注意与 padding 的区别：padding 会影响 hover 背景宽度，而 gapLeft 不会
			 * @param {Number} gap 间距值
			 */
			setGapLeft(gap: number): void;

			/**
			 * 设置菜单内容到右侧边缘的间距；注意与 padding 的区别：padding 会影响 hover 背景宽度，而 gapRight 不会
			 * @param {Number} gap 间距值
			 */
			setGapRight(gap: number): void;

			/**
			 * 设置 hover 状态下的菜单项背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下的菜单项背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置菜单底部到页面底部的最小距离
			 * @param {Number} margin 距离值
			 */
			setBottomMargin(margin: number): void;

			/**
			 * 设置是否启用快捷键
			 * @param {Boolean} enabled 是否启用快捷键
			 */
			setShortcutEnabled(enabled: boolean): void;

			/**
			 * 设置分割线颜色
			 * @param {color} color 颜色值
			 */
			setSeparatorColor(color: string): void;

			/**
			 * 设置分割线高度
			 * @param {Number} size 高度值
			 */
			setSeparatorSize(size: number): void;

			/**
			 * 设置菜单项前缀的宽度；前缀用来显示复选框、单选框
			 * @param {Number} width 宽度值
			 */
			setPrefixWidth(width: number): void;

			/**
			 * 设置菜单项前缀右侧的预留空白区域宽度
			 * @param {Number} gap 宽度值
			 */
			setPrefixGapRight(gap: number): void;

			/**
			 * 设置菜单项中图标的宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置菜单项中图标右侧的预留空白区域的宽度
			 * @param {Number} gap 宽度值
			 */
			setIconGapRight(gap: number): void;

			/**
			 * 设置菜单项中文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置菜单项中文字颜色
			 * @param {color} color 颜色
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置被禁用菜单项的文字颜色
			 * @param {color} color 颜色
			 */
			setDisabledColor(color: string): void;

			/**
			 * 设置 hover 状态菜单项的文字颜色
			 * @param {color} color 颜色
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置菜单项中文字右侧的预留空白区域的宽度
			 * @param {Number} gap 宽度值
			 */
			setLabelGapRight(gap: number): void;

			/**
			 * 设置菜单项中文字是否左侧对齐；如果为 true，即使菜单项没有图标，文字也会跳过图标区域，与其它菜单项的文字左对齐
			 * @param {Boolean} leftAligned 文字左侧是否对齐
			 */
			setLabelLeftAligned(leftAligned: boolean): void;

			/**
			 * 设置菜单项后缀右侧预留空白区域的宽度；后缀用来在 Label 右侧显示一段文字，如快捷键提示
			 * @param {Number} gap 宽度值
			 */
			setSuffixGapRight(gap: number): void;

			/**
			 * 设置子菜单指示符图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setIndicatorIcon(icon: string | object): void;

			/**
			 * 设置子菜单指示符图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIndicatorIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置子菜单指示符图标的宽度
			 * @param {Number} width 宽度值
			 */
			setIndicatorWidth(width: number): void;

			/**
			 * 设置子菜单指示符图标的颜色
			 * @param {color} color 颜色值
			 */
			setIndicatorColor(color: string): void;

			/**
			 * 设置 hover 状态下子菜单指示符图标的颜色
			 * @param {color} color 颜色值
			 */
			setHoverIndicatorColor(color: string): void;

			/**
			 * 设置选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOnIcon(icon: string | object): void;

			/**
			 * 设置选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOnIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOffIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOffIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置向上滚动指示图标
			 * @param {Object} icon 图标
			 */
			setScrollUpIndicator(icon: string | object): void;

			/**
			 * 获取向上滚动指示图标
			 * @return {Object} 图标
			 */
			getScrollUpIndicator(): string | object;

			/**
			 * 设置向上滚动指示图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setScrollUpIndicatorDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取向上滚动指示图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} drawable 图标
			 */
			getScrollUpIndicatorDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置向下滚动指示图标
			 * @param {Object} icon 图标
			 */
			setScrollDownIndicator(icon: string | object): void;

			/**
			 * 获取向下滚动指示图标
			 * @return {Object} 图标
			 */
			getScrollDownIndicator(): string | object;

			/**
			 * 设置向下滚动指示图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setScrollDownIndicatorDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取向下滚动指示图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} drawable 图标
			 */
			getScrollDownIndicatorDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置不可用状态的向上滚动指示图标
			 * @param {Object} icon 图标
			 */
			setDisabledScrollUpIndicator(icon: string | object): void;

			/**
			 * 获取不可用状态的向上滚动指示图标
			 * @return {Object} 图标
			 */
			getDisabledScrollUpIndicator(): string | object;

			/**
			 * 设置不可用状态的向上滚动指示图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDisabledScrollUpIndicatorDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取不可用状态的向上滚动指示图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} drawable 图标
			 */
			getDisabledScrollUpIndicatorDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置不可用状态的向下滚动指示图标
			 * @param {Object} icon 图标
			 */
			setDisabledScrollDownIndicator(icon: string | object): void;

			/**
			 * 获取不可用状态的向下滚动指示图标
			 * @return {Object} 图标
			 */
			getDisabledScrollDownIndicator(): string | object;

			/**
			 * 设置不可用状态的向下滚动指示图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDisabledScrollDownIndicatorDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取不可用状态的向下滚动指示图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} drawable 图标
			 */
			getDisabledScrollDownIndicatorDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置滚动指示条的高度
			 * @param {Number} height 高度值
			 */
			setScrollIndicatorHeight(height: number): void;

			/**
			 * 获取滚动指示条的高度
			 * @return {Number} 高度值
			 */
			getScrollIndicatorHeight(): number;
		}

		/**
		 * 菜单组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class Menu extends View {
			/**
			 * 获取菜单配置 json
			 * @return {Array} json
			 * @return  
			 */
			getItems(): Array<object>;

			/**
			 * 获取菜单项左右两侧预留空白区域的宽度
			 * @return {Number} 宽度值
			 */
			getGap(): number;

			/**
			 * 获取菜单项中图标的宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 获取菜单项中图标的高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取菜单项中图标右侧的预留空白区域的宽度
			 * @return {Number} 宽度值
			 */
			getIconGapRight(): number;

			/**
			 * 获取菜单项文字字体
			 * @return {String} 字体
			 */
			getLabelFont(): string;

			/**
			 * 获取菜单项文字颜色
			 * @return {color} 颜色
			 */
			getLabelColor(): string;

			/**
			 * 获取 hover 状态菜单项的文字颜色
			 * @return {color} 颜色
			 */
			getHoverLabelColor(): string;

			/**
			 * 获取 active 状态菜单项的文字颜色
			 * @return {color} 颜色
			 */
			getActiveLabelColor(): string;

			/**
			 * 获取 hover 状态下的菜单项背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverItemBackground(): string | object;

			/**
			 * 获取 hover 状态下的菜单项背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的菜单项背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getActiveItemBackground(): string | object;

			/**
			 * 获取 active 状态下的菜单项背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getActiveItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取弹出菜单对象
			 * @return {ht.ui.ContextMenu} 弹出菜单
			 */
			getDropDownMenu(): ht.ui.ContextMenu;

			/**
			 * 绘制菜单项的背景
			 * @param {ht.ui.drawable.Drawable} drawable 绘制对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 */
			drawItemBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, item: object): void;

			/**
			 * 绘制菜单项的文本
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} label 文本
			 * @param {String} font 字体
			 * @param {color} color 颜色
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Object} item 菜单项
			 */
			drawLabel(g: CanvasRenderingContext2D, label: string, font: string, color: string, x: number, y: number, width: number, height: number, item: object): void;

			/**
			 * 点击菜单项时调用，内部调用 action 回调并派发 action 事件
			 * @param {Object} item 菜单项
			 * @param {Event} e 鼠标事件
			 */
			clickItem(item: object, e: MouseEvent | TouchEvent): void;

			/**
			 * 显示指定菜单项的弹出菜单
			 * @param {Object} item 菜单项
			 */
			show(item: object): void;

			/**
			 * 隐藏弹出菜单
			 */
			hide(): void;

			/**
			 * 弹出菜单是否在显示
			 * @return {Boolean} 是否显示
			 */
			isShowing(): boolean;

			/**
			 * 删除一个菜单项
			 * @param {String} path 菜单项的路径
			 * @example
			 * menu.deleteItem('File/New'); // 删除 File 菜单下的 New 子菜单项
			 * menu.deeteItem('File/`/New`') // 如果菜单项文字中有 / 特殊字符，用 ` 将其包围即可
			 */
			deleteItem(path: string): void;

			/**
			 * 查找菜单项
			 * @param {String} path 菜单项的路径
			 * @return {Object} 菜单项
			 */
			findItem(path: string): object;

			/**
			 * 增加菜单项
			 * @param {String} path 菜单项的路径
			 * @param {Object} [properties] 菜单项属性
			 * @example
			 * menu.addItem('File/New', { icon: 'test.png' });
			 */
			addItem(path: string, properties?: object): void;

			/**
			 * 遍历所有的菜单项，并返回第一个与参数 label 匹配的菜单项
			 * @param {String} label 菜单项文本
			 * @return {Object} 菜单项
			 */
			findItemByLabel(label: string): object;

			/**
			 * 遍历所有的菜单项，并返回第一个与参数 id 匹配的菜单项
			 * @param {String|Number} id 菜单项 id
			 * @return {Object} 菜单项
			 */
			findItemById(id: string | number): object;

			/**
			 * 选中一个菜单项(针对单选或多选菜单项)
			 * @param {Object} item 菜单项
			 * @param item 
			 */
			selectItem(item: object): void;

			/**
			 * 根据 id 选中一个菜单项(针对单选或多选菜单项)
			 * @param {String|Number} id 菜单项 id
			 */
			selectItemById(id: string | number): void;

			/**
			 * 在菜单项后面增加一个分隔条
			 * @param {String} path 菜单项路径
			 */
			addSeparator(path: string): void;

			/**
			 * 彻底销毁菜单，包括删除 DOM 对象、注销全局键盘事件监听、全局鼠标事件监听等
			 */
			dispose(): void;

			/**
			 * 设置菜单配置 json
			 * @param {Array} items 配置json
			 */
			setItems(items: Array<object>): void;

			/**
			 * 设置菜单项左右两侧预留空白区域的宽度
			 * @param {Number} gap 宽度值
			 */
			setGap(gap: number): void;

			/**
			 * 设置菜单项中图标的宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置菜单项中图标的高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置菜单项中图标右侧的预留空白区域的宽度
			 * @param {Number} gap 宽度值
			 */
			setIconGapRight(gap: number): void;

			/**
			 * 设置菜单项文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 获取菜单项文字颜色
			 * @param {color} color 颜色
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置 hover 状态菜单项的文字颜色
			 * @param {color} color 颜色
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置 active 状态菜单项的文字颜色
			 * @param {color} color 颜色
			 */
			setActiveLabelColor(color: string): void;

			/**
			 * 设置 hover 状态下的菜单项背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverItemBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下的菜单项背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的菜单项背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setActiveItemBackground(background: string | object): void;

			/**
			 * 设置 active 状态下的菜单项背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setActiveItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;
		}

		/**
		 * 文本框组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TextField extends View {
			/**
			 * 获取正常状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIcon(): string | object;

			/**
			 * 获取 hover 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverIcon(): string | object;

			/**
			 * 获取 active 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveIcon(): string | object;

			/**
			 * 获取正常状态下图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取图标的 Drawable 对象；此函数根据当前按钮的状态(normal、hover、active) 返回相应的 Drawable，如：hover 状态下返回 getHoverIconDrawable()
			 * @param {String} [state] 状态，如果未指定，使用 textField.getIconState()
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCurrentIconDrawable(state?: string): ht.ui.drawable.Drawable;

			/**
			 * 获取图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 获取图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取图标和文字内容之间的距离
			 * @return {Number} 距离值
			 */
			getIconTextGap(): number;

			/**
			 * 获取图标的位置
			 * @return {String} 图标位置，值可能为 'left'|'right'
			 */
			getIconPosition(): string;

			/**
			 * 获取文字颜色
			 * @return {color} 文字颜色
			 */
			getColor(): string;

			/**
			 * 获取文字字体
			 * @return {String} 文字字体
			 */
			getFont(): string;

			/**
			 * 获取输入验证正则表达式
			 * @return {RegExp} 正则表达式
			 */
			getMaskRe(): RegExp;

			/**
			 * 获取输入提示
			 * @return {String} 输入提示
			 */
			getPlaceholder(): string;

			/**
			 * 是否只读
			 * @return {Boolean|String} 是否只读，值为：true|false|'entire'
			 */
			isReadOnly(): boolean | string;

			/**
			 * 获取输入文本的最大长度
			 * @return {Number} 最大长度
			 */
			getMaxLength(): number;

			/**
			 * 是否是即时模式；在这种模式下，每输入一个字符 value 属性变化事件就会立即被派发，否则只有失去焦点或敲回车时才被派发
			 * @return {Boolean} 是否是即时模式
			 */
			isInstant(): boolean;

			/**
			 * 获取文本框类型；注意：这个属性本质是 input 标签的 type 属性的映射，因此某些特殊 type 类型依赖浏览器是否支持
			 * @return {String} 文本框类型
			 */
			getType(): string;

			/**
			 * 获取图标状态
			 * @return {String} 图标状态，值可能为：'normal'|'hover'|'active'
			 */
			getIconState(): string;

			/**
			 * 获取文本框的值
			 * @return {Object} 文本框值
			 */
			getValue(): any;

			/**
			 * 获取组件内部的 input 框
			 * @return {HTMLInputElement} input 框
			 */
			getInput(): HTMLInputElement;

			/**
			 * 获取组件在表单中的名称
			 * @return {String} 名称
			 */
			getFormDataName(): string;

			/**
			 * 获取组件在表单中的值
			 * @return {Object} 值
			 */
			getFormDataValue(): any;

			/**
			 * 获取影响表单值的属性映射表；这些属性发生变化会使表单工具重新从此组件取值
			 * @return {Object} 属性映射表
			 */
			getFormDataProperties(): object;

			/**
			 * 创建并初始化 input 框
			 * @return {HTMLInputElement} input 框
			 */
			initInput(): HTMLInputElement;

			/**
			 * 判断是否点击中图标
			 * @param {Event} event 事件对象
			 */
			iconHitTest(event: object): void;

			/**
			 * 绘制图标
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 设置正常状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setHoverIcon(icon: string | object): void;

			/**
			 * 设置 active 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setActiveIcon(icon: string | object): void;

			/**
			 * 设置正常状态下图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置图标和文字内容之间的距离
			 * @param {Number} gap 距离值
			 */
			setIconTextGap(gap: number): void;

			/**
			 * 设置图标的位置
			 * @param {String} position 图标位置，值可能为 'left'|'right'
			 */
			setIconPosition(position: string): void;

			/**
			 * 设置文字颜色
			 * @param {color} color 文字颜色
			 */
			setColor(color: string): void;

			/**
			 * 设置文字字体
			 * @param {String} font 文字字体
			 */
			setFont(font: string): void;

			/**
			 * 设置输入验证正则表达式；用户每输入一个字符，都会通过这个正则表达式进行验证，如果验证失败，这个字符会被忽略
			 * @param {RegExp} maskRe 正则表达式
			 * @example
			 * textField.setMaskRe(/[\d\-]/); // 只允许数字输入
			 */
			setMaskRe(maskRe: RegExp): void;

			/**
			 * 设置输入提示
			 * @param {String} placeholder 输入提示
			 */
			setPlaceholder(placeholder: string): void;

			/**
			 * 设置只读
			 * @param {Boolean|String} readOnly 是否只读，值为：true|false|'entire'；当值为 true 时，只有文本框被禁用，右侧图标仍然可以点击；值为 'entire' 时，文本框和右侧图标都不响应交互动作
			 */
			setReadOnly(readOnly: boolean | string): void;

			/**
			 * 设置输入文本的最大长度
			 * @param {Number} maxLength 最大长度
			 */
			setMaxLength(maxLength: number): void;

			/**
			 * 设置即时模式；在这种模式下，每输入一个字符 value 属性变化事件就会立即被派发，否则只有失去焦点或敲回车时才被派发
			 * @param {Boolean} instant 是否是即时模式
			 */
			setInstant(instant: boolean): void;

			/**
			 * 设置文本框类型；注意：这个属性本质是 input 标签的 type 属性的映射，因此某些特殊 type 类型依赖浏览器是否支持
			 * @param {String} type 文本框类型
			 */
			setType(type: string): void;

			/**
			 * 设置文本框的值
			 * @param {Object} value 文本框值
			 */
			setValue(value: any): void;

			/**
			 * 设置组件在表单中的名称
			 * @param {String} name 名称
			 */
			setFormDataName(name: string): void;

			/**
			 * 获取显示值的格式化函数
			 * @return {Function} 格式化函数
			 */
			getDisplayFunc(): Function;

			/**
			 * 设置显示值的格式化函数
			 * @param {Function} func 格式化函数，示例：function(value) { return 'Format:' + value };
			 */
			setDisplayFunc(func: (value: string) => string): void;
		}

		/**
		 * 文本组合框
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.HBoxLayout}
		 * @example
		 * inputGroup = new ht.ui.InputGroup();
		 * inputGroup.setPrefix('http://www.');
		 * var combobox = new ht.ui.ComboBox({datas: ['.com', '.cn', '.com.cn', '.it']});
		 * combobox.setReadOnly(true);
		 * combobox.setPreferredSize(80, 20);
		 * inputGroup.setSuffix(combobox);
		 * inputGroup.addToDOM(window, {x: 10, y: 10, width: 300, height: 22});
		 * inputGroup.on('p:value', function(e) { // 监听选择事件
		 *      console.log(e.newValue);
		 * });
		 */
		export class InputGroup extends HBoxLayout {
			/**
			 * 获取组件在表单中的名称
			 * @return {String} 名称
			 */
			getFormDataName(): string;

			/**
			 * 设置组件在表单中的名称
			 * @param {String} name 名称
			 */
			setFormDataName(name: string): void;

			/**
			 * 获取组件在表单中的值
			 * @return {Object} 值
			 */
			getFormDataValue(): any;

			/**
			 * 获取影响表单值的属性映射表；这些属性发生变化会使表单工具重新从此组件取值
			 * @return {Object} 属性映射表
			 */
			getFormDataProperties(): object;

			/**
			 * 设置前缀，前缀显示在文本框左侧
			 * @param {String|ht.ui.View} prefix 设置前缀；如果参数为字符串自动转换为 ht.ui.Label 组件展示
			 */
			setPrefix(prefix: string | ht.ui.View): void;

			/**
			 * 设置后缀，前缀显示在文本框右侧
			 * @param {String|ht.ui.View} suffix 设置后缀；如果参数为字符串自动转换为 ht.ui.Label 组件展示
			 */
			setSuffix(suffix: string | ht.ui.View): void;

			/**
			 * 设置输入组件
			 * @param {ht.ui.View} input 输入组件
			 */
			setInput(input: ht.ui.View): void;

			/**
			 * 获取文本框的值
			 * @return {Object} 文本框值
			 */
			getValue(): any;

			/**
			 * 设置文本框的值
			 * @param {Object} value 文本框值
			 */
			setValue(value: any): void;
		}

		/**
		 * 数字输入框组件，提供两个按钮快速调整值
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.TextField}
		 */
		export class NumberInput extends TextField {
			/**
			 * 获取增大按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIncreaseIcon(): string | object;

			/**
			 * 获取增大按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIncreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置增大按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setIncreaseIcon(icon: string | object): void;

			/**
			 * 设置增大按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIncreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hover 状态的增大按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverIncreaseIcon(): string | object;

			/**
			 * 获取 hover 状态的增大按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverIncreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hover 状态的增大按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverIncreaseIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的增大按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverIncreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的增大按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveIncreaseIcon(): string | object;

			/**
			 * 获取 active 状态的增大按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveIncreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的增大按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setActiveIncreaseIcon(icon: string | object): void;

			/**
			 * 设置 active 状态的增大按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveIncreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取减小按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getDecreaseIcon(): string | object;

			/**
			 * 获取减小按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getDecreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置减小按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setDecreaseIcon(icon: string | object): void;

			/**
			 * 设置减小按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setDecreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hover 状态的减小按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverDecreaseIcon(): string | object;

			/**
			 * 获取 hover 状态的减小按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverDecreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hover 状态的减小按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverDecreaseIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的减小按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverDecreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的减小按钮图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveDecreaseIcon(): string | object;

			/**
			 * 获取 active 状态的减小按钮图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveDecreaseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的减小按钮图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setActiveDecreaseIcon(icon: string | object): void;

			/**
			 * 设置 active 状态的减小按钮图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveDecreaseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取增加和减小按钮调整值时的步进
			 * @return {Number} 步进
			 */
			getStep(): number;

			/**
			 * 设置增加和减小按钮调整值时的步进
			 * @param {Number} step 步进
			 */
			setStep(step: number): void;

			/**
			 * 获取允许输入的最大值
			 * @return {Number} 最大值
			 */
			getMax(): number;

			/**
			 * 设置允许输入的最大值
			 * @param {Number} max 最大值
			 */
			setMax(max: number): void;

			/**
			 * 获取允许输入的最小值
			 * @return {Number} 最小值
			 */
			getMin(): number;

			/**
			 * 设置允许输入的最小值
			 * @param {Number} min 最小值
			 */
			setMin(min: number): void;

			/**
			 * 此函数在 NumberInput 中无效，请使用 {@link ht.ui.NumberInput#increaseIconHitTest increaseIconHitTest} 和 {@link ht.ui.NumberInput#decreaseIconHitTest decreaseIconHitTest}
			 */
			iconHitTest(): void;

			/**
			 * 判断是否点击中增加按钮
			 * @param {Event} event 事件对象
			 */
			increaseIconHitTest(event: object): void;

			/**
			 * 判断是否点击中减小按钮
			 * @param {Event} event 事件对象
			 */
			decreaseIconHitTest(event: object): void;

			/**
			 * 获取增加和减小图标是否可见
			 * @return {Boolean}
			 */
			isIconVisible(): boolean;

			/**
			 * 设置增加和减小图标是否可见
			 * @param {Boolean} visible
			 */
			setIconVisible(visible: boolean): void;
		}

		/**
		 * 文本域组件，可用来编辑和显示多行文本
		 * 样式属性(不含从父类继承)：lineHeight, autoRefreshPreferredSize
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.TextField}
		 */
		export class TextArea extends TextField {
			/**
			 * 获取行高
			 * @return {Number} 高度值
			 */
			getLineHeight(): number;

			/**
			 * 判断是否自动刷新 preferredSize
			 * @return {Boolean} 是否自动刷新
			 */
			isAutoRefreshPreferredSize(): boolean;

			/**
			 * 设置行高
			 * @param {Number} lineHeight 高度值
			 */
			setLineHeight(lineHeight: number): void;

			/**
			 * 设置是否自动刷新 preferredSize
			 * @param {Boolean} autoRefresh 是否自动刷新
			 */
			setAutoRefreshPreferredSize(autoRefresh: boolean): void;
		}

		/**
		 * 组合框组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.TextField}
		 * @example
		 * // 只有纯文本的组合框
		 * comboBox1 = new ht.ui.ComboBox();
		 * comboBox1.setDatas(['HT core', 'HT ContextMenu', 'HT Form']);
		 * comboBox1.addToDOM(window, {x: 10, y: 10, width: 160, height: 22});
		 * comboBox.on('p:value', function(e) { // 监听选择事件
		 *        console.log(e.newValue);
		 *   });
		 * 
		 * // 带 icon 的组合框
		 * var datas = [
		 *     {
		 *         label: '女',
		 *         id: 0,
		 *         icon: 'res/male.png'
		 *     },
		 *     {
		 *         label: '男',
		 *         id: 1,
		 *         icon: 'res/female.png'
		 *     }
		 * ];
		 * comboBox2 = new ht.ui.ComboBox();
		 * comboBox2.setDatas(datas);
		 * comboBox2.on('p:value', function(e) {
		 *      console.log(e.newValue);
		 * });
		 * comboBox2.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class ComboBox extends TextField {
			/**
			 * 获取组合框选中的值，默认情况下这个函数的返回值是一个数据对象(datas 数组中的元素)
			 * 如果指定了 valueField，此函数返回值为数据对象中的属性值
			 * @return {Object} 组件值
			 */
			getValue(): any;

			/**
			 * 获取数据对象中用于显示的属性，默认为 label
			 * @return {String} 属性名
			 */
			getDisplayField(): string;

			/**
			 * 设置数据对象中用于显示的属性
			 * @param {String} displayField 属性名，默认为 label
			 */
			setDisplayField(displayField: string): void;

			/**
			 * 获取数据对象中的图标属性名，默认为 icon
			 * @return {String} 属性名
			 */
			getIconField(): string;

			/**
			 * 设置数据对象中的图标属性名
			 * @param {String} iconField 属性名，默认为 icon
			 */
			setIconField(iconField: string): void;

			/**
			 * 获取数据对象中的 id 属性名
			 * @return {String} 属性名
			 */
			getValueField(): string;

			/**
			 * 设置数据对象中的 id 属性名；需要注意，默认情况下 comboBox.getValue() 返回的是数据对象，如果指定了此参数，
			 * getValue() 和 setValue() 的返回值和参数都是数据对象中对应的属性
			 * @param {String} valueField 属性名
			 */
			setValueField(valueField: string): void;

			/**
			 * 获取当前选中的属性对象
			 * @return {Object} 属性对象
			 */
			getValueObject(): object;

			/**
			 * 获取选中值的图标的宽度
			 * @return {Number} 宽度值
			 */
			getValueIconWidth(): number;

			/**
			 * 获取选中值的图标的和文字之间的距离
			 * @return {Number} 间距值
			 */
			getValueIconTextGap(): number;

			/**
			 * 设置选中值的图标的高度
			 * @param {Number} height 高度值
			 */
			getValueIconHeight(height: number): void;

			/**
			 * 获取下拉模板类
			 * @return {String|Class} 下拉模板类
			 */
			getDropDownTemplate(): string | Function;

			/**
			 * 获取下拉模板属性配置表
			 * @return {Object} 属性配置表
			 */
			getDropDownConfig(): object;

			/**
			 * 获取下拉数据数组，格式为：[{ id: id1, label: label1, icon: icon1 }, { id: id2, label: label2, icon: icon2 }] 或 [label1, label2, label3]
			 * @return {Array} 数据
			 */
			getDatas(): Array<any>;

			/**
			 * 获取 readOnly 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getReadOnlyBackground(): string | object;

			/**
			 * 获取 hover 和 readOnly 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverReadOnlyBackground(): string | object;

			/**
			 * 获取 active 和 readOnly 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getActiveReadOnlyBackground(): string | object;

			/**
			 * 获取 readOnly 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getReadOnlyBackgroundDrawble(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 和 readOnly 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverReadOnlyBackgroundDrawble(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 和 readOnly 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getActiveReadOnlyBackgroundDrawble(): ht.ui.drawable.Drawable;

			/**
			 * 设置 readOnly 状态下的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setReadOnlyBackground(background: string | object): void;

			/**
			 * 设置 hover 和 readOnly 状态下的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverReadOnlyBackground(background: string | object): void;

			/**
			 * 设置 active 和 readOnly 状态下的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setActiveReadOnlyBackground(background: string | object): void;

			/**
			 * 设置 readOnly 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setReadOnlyBackgroundDrawble(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 和 readOnly 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverReadOnlyBackgroundDrawble(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 和 readOnly 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setActiveReadOnlyBackgroundDrawble(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 readOnly 状态下的展开图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getReadOnlyIcon(): string | object;

			/**
			 * 获取 readOnly 状态下的展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getReadOnlyIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 readOnly 状态下的展开图标；可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setReadOnlyIcon(icon: string | object): void;

			/**
			 * 设置 readOnly 状态下的展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setReadOnlyIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 根据下标选中数据
			 * @param {Number} index 下标
			 */
			selectAt(index: number): void;

			/**
			 * 判断下拉框是否处于打开状态
			 * @return {Boolean} 是否处于打开状态
			 */
			isOpened(): boolean;

			/**
			 * 绘制选中值图标
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawValueIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 打开下拉框
			 */
			open(): void;

			/**
			 * 关闭下拉框
			 */
			close(): void;

			/**
			 * 切换下拉框状态(如果处于关闭状态将其打开；如果处于打开状态则将其关闭)
			 */
			toggle(): void;

			/**
			 * 设置组合框的值
			 * @param {Object} value 组件值
			 */
			setValue(value: any): void;

			/**
			 * 设置选中值的图标的宽度
			 * @param {Number} width 宽度值
			 */
			setValueIconWidth(width: number): void;

			/**
			 * 设置选中值的图标的和文字之间的距离
			 * @param {Number} gap 间距值
			 */
			setValueIconTextGap(gap: number): void;

			/**
			 * 设置下拉模板类；这个模板类必须是 ht.ui.DropDownTemplate 的子类，开发者也可以继承这个类实现自己的下拉组件
			 * @param {String|Class} template 下拉模板类，如果是字符串，可以使用 $ 加样式名指定外部样式，如：'ht.ui.ListDropDown$myList'
			 */
			setDropDownTemplate(template: string | Function): void;

			/**
			 * 设置下拉模板属性配置表
			 * @param {Object} config 属性配置表
			 * @example
			 * comboBox.setDropDownConfig({
			 * 	'width': 100, // 下拉框宽度
			 * 	'height': 100, // 下拉框高度
			 * 	'dropDownView.background': 'red' // dropDownView.xxx 用来设置下拉组件的属性
			 * });
			 */
			setDropDownConfig(config: object): void;

			/**
			 * 设置下拉数据数组
			 * @param {Array} datas 数据数组，格式为：[{ id: id1, label: label1, icon: icon1 }, { id: id2, label: label2, icon: icon2 }] 或 [label1, label2, label3]
			 */
			setDatas(datas: Array<object>): void;
		}

		/**
		 * 多选下拉框组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.FlowLayout}
		 * @example
		 * // 只有纯文本的组合框
		 * multiSelect = new ht.ui.MultiSelect();
		 * multiSelect.setDatas(['HT core', 'HT ContextMenu', 'HT Form']);
		 * multiSelect.addToDOM(window, {x: 10, y: 10, width: 160, height: 22});
		 * multiSelect.on('p:value', function(e) { // 监听选择事件
		 *        console.log(e.newValue);
		 *   });
		 */
		export class MultiSelect extends FlowLayout {
			/**
			 * 获取组件在表单中的名称
			 * @return {String} 名称
			 */
			getFormDataName(): string;

			/**
			 * 设置组件在表单中的名称
			 * @param {String} name 名称
			 */
			setFormDataName(name: string): void;

			/**
			 * 获取组件在表单中的值
			 * @return {Object} 值
			 */
			getFormDataValue(): any;

			/**
			 * 获取影响表单值的属性映射表；这些属性发生变化会使表单工具重新从此组件取值
			 * @return {Object} 属性映射表
			 */
			getFormDataProperties(): object;

			/**
			 * 是否是即时模式
			 * @return {Boolean} 是否是即时模式
			 */
			isInstant(): boolean;

			/**
			 * 设置即时模式
			 * @param {Boolean} instant 是否是即时模式
			 */
			setInstant(instant: boolean): void;

			/**
			 * 获取正常状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIcon(): string | object;

			/**
			 * 获取 hover 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverIcon(): string | object;

			/**
			 * 获取 active 状态下的图标；可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getActiveIcon(): string | object;

			/**
			 * 获取正常状态下图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取图标的 Drawable 对象；此函数根据当前按钮的状态(normal、hover、active) 返回相应的 Drawable，如：hover 状态下返回 getHoverIconDrawable()
			 * @param {String} [state] 状态，如果未指定，使用 multiSelect.getIconState()
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCurrentIconDrawable(state?: string): ht.ui.drawable.Drawable;

			/**
			 * 获取图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 设置正常状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setHoverIcon(icon: string | object): void;

			/**
			 * 设置 active 状态下的图标
			 * @param {Object} icon 图标；可以是颜色或者图片等
			 */
			setActiveIcon(icon: string | object): void;

			/**
			 * 设置正常状态下图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 获取组合框选中的值，默认情况下这个函数的返回值是一个数据对象(datas 数组中的元素)
			 * 如果指定了 valueField，此函数返回值为数据对象中的属性值
			 * @return {Object} 组件值
			 */
			getValue(): Array<any>;

			/**
			 * 获取数据对象中用于显示的属性，默认为 label
			 * @return {String} 属性名
			 */
			getDisplayField(): string;

			/**
			 * 设置数据对象中用于显示的属性
			 * @param {String} displayField 属性名，默认为 label
			 */
			setDisplayField(displayField: string): void;

			/**
			 * 获取数据对象中的图标属性名，默认为 icon
			 * @return {String} 属性名
			 */
			getIconField(): string;

			/**
			 * 设置数据对象中的图标属性名
			 * @param {String} iconField 属性名，默认为 icon
			 */
			setIconField(iconField: string): void;

			/**
			 * 获取数据对象中的 id 属性名，默认为 id
			 * @return {String} 属性名
			 */
			getValueField(): string;

			/**
			 * 设置数据对象中的 id 属性名；需要注意，默认情况下 multiSelect.getValue() 返回的是数据对象，如果指定了此参数，
			 * getValue() 和 setValue() 的返回值和参数都是数据对象中对应的属性
			 * @param {String} valueField 属性名，默认为 id
			 */
			setValueField(valueField: string): void;

			/**
			 * 获取当前选中的属性对象数组
			 * @return {Array} 属性对象数组
			 */
			getValueObjects(): Array<any>;

			/**
			 * 设置当前选中的属性对象数组
			 * @param {Array} valueObjects 属性对象数组
			 */
			setValueObjects(valueObjects: Array<any>): void;

			/**
			 * 获取下拉模板类
			 * @return {String|Class} 下拉模板类
			 */
			getDropDownTemplate(): string | Function;

			/**
			 * 获取下拉模板属性配置表
			 * @return {Object} 属性配置表
			 */
			getDropDownConfig(): object;

			/**
			 * 获取下拉数据数组，格式为：[{ id: id1, label: label1, icon: icon1 }, { id: id2, label: label2, icon: icon2 }] 或 [label1, label2, label3]
			 * @return {Array} 数据
			 */
			getDatas(): Array<object>;

			/**
			 * 根据下标选中数据
			 * @param {Number} index 下标
			 */
			selectAt(index: number): void;

			/**
			 * 判断下拉框是否处于打开状态
			 * @return {Boolean} 是否处于打开状态
			 */
			isOpened(): boolean;

			/**
			 * 打开下拉框
			 */
			open(): void;

			/**
			 * 关闭下拉框
			 */
			close(): void;

			/**
			 * 切换下拉框状态(如果处于关闭状态将其打开；如果处于打开状态则将其关闭)
			 */
			toggle(): void;

			/**
			 * 设置组合框的值
			 * @param {Object} value 组件值
			 */
			setValue(value: Array<any>): void;

			/**
			 * 设置下拉模板类；这个模板类必须是 ht.ui.DropDownTemplate 的子类，开发者也可以继承这个类实现自己的下拉组件
			 * @param {String|Class} template 下拉模板类，如果是字符串，可以使用 $ 加样式名指定外部样式，如：'ht.ui.ListDropDown$myList'
			 */
			setDropDownTemplate(template: string | Function): void;

			/**
			 * 设置下拉模板属性配置表
			 * @param {Object} config 属性配置表
			 * @example
			 * multiSelect.setDropDownConfig({
			 * 	'width': 100, // 下拉框宽度
			 * 	'height': 100, // 下拉框高度
			 * 	'dropDownView.background': 'red' // dropDownView.xxx 用来设置下拉组件的属性
			 * });
			 */
			setDropDownConfig(config: object): void;

			/**
			 * 设置下拉数据数组
			 * @param {Array} datas 数据数组，格式为：[{ id: id1, label: label1, icon: icon1 }, { id: id2, label: label2, icon: icon2 }] 或 [label1, label2, label3]
			 */
			setDatas(datas: Array<object>): void;
		}

		/**
		 * 日期时间选择面板
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class DateTimePane extends View {
			/**
			 * 获取选中过滤器函数
			 * @return {Function}
			 */
			getSelectableFunc(): (date: Date) => boolean;

			/**
			 * 设置选中过滤器函数
			 * @param {Function} func 选中过滤器函数，如只允许选中今天之后的日期：dateTimePane.setSelectableFunc(function(date) { return date > new Date() })
			 */
			setSelectableFunc(func: (date: Date) => boolean): void;

			/**
			 * 获取类型
			 * @return {String} 类型，值为：year|month|date|datetime|time
			 */
			getType(): string;

			/**
			 * 设置类型，如只允许选择日期，不允许选择时间，可将参数设置为 date
			 * @param {String} type 类型，值为：year|month|date|datetime|time
			 */
			setType(type: string): void;

			/**
			 * 获取周标题
			 * @return {Array} 周标题，默认值为：['日', '一', '二', '三', '四', '五', '六']
			 */
			getWeekLabels(): Array<string>;

			/**
			 * 设置周标题
			 * @param {Array} weekLabels 周标题，默认值为：['日', '一', '二', '三', '四', '五', '六']
			 */
			setWeekLabels(weekLabels: Array<string>): void;

			/**
			 * 获取时间标题
			 * @return {Array} 时间标题，默认值为：['小时', '分钟', '秒']
			 */
			getTimeLabels(): Array<string>;

			/**
			 * 设置时间标题
			 * @param {Array} timeLabels 时间标题，默认值为：['小时', '分钟', '秒']
			 */
			setTimeLabels(timeLabels: Array<string>): void;

			/**
			 * 获取年份格式
			 * @return {String} 年份格式，默认值为 'YYYY 年'，其中 'YYYY' 为格式化标记，支持的格式如下：
			 * YYYY: 1970 1971 ...
			 * YY: 79 71 ...
			 */
			getYearLabel(): string;

			/**
			 * 设置年份格式
			 * @param {String} year 年份格式，默认值为 'YYYY 年'，其中 'YYYY' 为格式化标记，支持的格式如下：
			 * YYYY: 1970 1971 ...
			 * YY: 79 71 ...
			 */
			setYearLabel(year: string): void;

			/**
			 * 获取月份格式
			 * @return {String} 月份格式，默认值为 'MM 月'，其中 'MM' 为格式化标记，支持的格式如下：
			 * M: 1 2 ... 12
			 * MM: 01 02 ... 12
			 * MMM: Jan Feb ... Dec
			 * MMMM: January February ... December
			 */
			getMonthLabel(): string;

			/**
			 * 设置月份格式
			 * @param {String} month 月份格式，默认值为 'MM 月'，其中 'MM' 为格式化标记，支持的格式如下：
			 * M: 1 2 ... 12
			 * MM: 01 02 ... 12
			 * MMM: Jan Feb ... Dec
			 * MMMM: January February ... December
			 */
			setMonthLabel(month: string): void;

			/**
			 * 获取年月顺序
			 * @return {String} 默认为：yearMonth，英文格式一般为：monthYear
			 */
			getYearMonthOrder(): string;

			/**
			 * 设置年月顺序
			 * @param {String} order 默认为：yearMonth，英文格式一般为：monthYear
			 */
			setYearMonthOrder(order: string): void;

			/**
			 * 获取文字字体
			 * @return {String} 字体
			 */
			getLabelFont(): string;

			/**
			 * 设置文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 获取上一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getPrevYear(): string | object;

			/**
			 * 设置上一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setPrevYear(icon: string | object): void;

			/**
			 * 获取上一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getPrevYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置上一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setPrevYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取下一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getNextYear(): string | object;

			/**
			 * 设置下一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setNextYear(icon: string | object): void;

			/**
			 * 获取下一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getNextYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置下一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setNextYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取上个月图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getPrevMonth(): string | object;

			/**
			 * 设置上个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setPrevMonth(icon: string | object): void;

			/**
			 * 获取上个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getPrevMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置上个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setPrevMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取下个月图标，可以是颜色、图片等
			 * @return {Object} 图标  
			 */
			getNextMonth(): string | object;

			/**
			 * 设置下个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setNextMonth(icon: string | object): void;

			/**
			 * 获取下个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getNextMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置下个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setNextMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hove 状态的上一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getHoverPrevYear(): string | object;

			/**
			 * 设置 hove 状态的上一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setHoverPrevYear(icon: string | object): void;

			/**
			 * 获取 hove 状态的上一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverPrevYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hove 状态的上一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverPrevYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hove 状态的下一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getHoverNextYear(): string | object;

			/**
			 * 设置 hove 状态的下一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setHoverNextYear(icon: string | object): void;

			/**
			 * 获取 hove 状态的下一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverNextYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hove 状态的下一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverNextYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hove 状态的上个月图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getHoverPrevMonth(): string | object;

			/**
			 * 设置 hove 状态的上个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setHoverPrevMonth(icon: string | object): void;

			/**
			 * 获取 hove 状态的上个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverPrevMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hove 状态的上个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverPrevMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hove 状态的下个月图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getHoverNextMonth(): string | object;

			/**
			 * 设置 hove 状态的下个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setHoverNextMonth(icon: string | object): void;

			/**
			 * 获取 hove 状态的下个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverNextMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hove 状态的下个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverNextMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的上一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getActivePrevYear(): string | object;

			/**
			 * 设置 active 状态的上一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setActivePrevYear(icon: string | object): void;

			/**
			 * 获取 active 状态的上一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActivePrevYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的上一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActivePrevYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的下一年图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getActiveNextYear(): string | object;

			/**
			 * 设置 active 状态的下一年图标
			 * @param {Object} icon 图标, 可以是颜色、图片等
			 */
			setActiveNextYear(icon: string | object): void;

			/**
			 * 获取 active 状态的下一年图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveNextYearDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的下一年图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveNextYearDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的上个月图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getActivePrevMonth(): string | object;

			/**
			 * 设置 active 状态的上个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setActivePrevMonth(icon: string | object): void;

			/**
			 * 获取 active 状态的上个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActivePrevMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的上个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActivePrevMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 active 状态的下个月图标，可以是颜色、图片等
			 * @return {Object} 图标
			 */
			getActiveNextMonth(): string | object;

			/**
			 * 设置 active 状态的下个月图标
			 * @param {Object} icon 图标，可以是颜色、图片等
			 */
			setActiveNextMonth(icon: string | object): void;

			/**
			 * 获取 active 状态的下个月图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getActiveNextMonthDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 active 状态的下个月图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setActiveNextMonthDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取标题栏中文字颜色
			 * @return {color} 颜色值
			 */
			getHeaderTitleColor(): string;

			/**
			 * 设置标题栏中文字颜色
			 * @param {color} color 颜色值
			 */
			setHeaderTitleColor(color: string): void;

			/**
			 * 获取标题栏中文字 hover 状态颜色
			 * @return {color} 颜色值
			 */
			getHoverHeaderTitleColor(): string;

			/**
			 * 设置标题栏中文字 hover 状态颜色
			 * @param {color} color 颜色值
			 */
			setHoverHeaderTitleColor(color: string): void;

			/**
			 * 获取周标题文字颜色
			 * @return {color} 颜色值
			 */
			getWeekTitleColor(): string;

			/**
			 * 设置周标题文字颜色
			 * @param {color} color 颜色值
			 */
			setWeekTitleColor(color: string): void;

			/**
			 * 获取网格(日期、年份、月份)文字颜色
			 * @return {color} 颜色值
			 */
			getGridColor(): string;

			/**
			 * 设置网格(日期、年份、月份)文字颜色
			 * @param {color} color 颜色值
			 */
			setGridColor(color: string): void;

			/**
			 * 获取日期格子中其它月份的日期的文字颜色
			 * @return {color} 颜色值
			 */
			getOtherMonthGridColor(): string;

			/**
			 * 设置日期格子中其它月份的日期的文字颜色
			 * @param {color} color 颜色值
			 */
			setOtherMonthGridColor(color: string): void;

			/**
			 * 获取 hover 状态的网格(日期、年份、月份)文字颜色
			 * @return {color} 颜色值
			 */
			getHoverGridColor(): string;

			/**
			 * 设置 hover 状态的网格(日期、年份、月份)文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverGridColor(color: string): void;

			/**
			 * 获取选中状态的网格(日期、年份、月份)文字颜色
			 * @return {color} 颜色值
			 */
			getSelectGridColor(): string;

			/**
			 * 设置选中状态的网格(日期、年份、月份)文字颜色
			 * @param {color} color 颜色值
			 */
			setSelectGridColor(color: string): void;

			/**
			 * 获取禁用(不可选中)状态的日期网格文字颜色
			 * @return {color} 颜色值
			 */
			getDisabledGridColor(): string;

			/**
			 * 设置禁用(不可选中)状态的日期网格文字颜色
			 * @param {color} color 颜色值
			 */
			setDisabledGridColor(color: string): void;

			/**
			 * 获取时间文字颜色
			 * @return {color} 颜色值
			 */
			getTimeColor(): string;

			/**
			 * 设置时间文字颜色
			 * @param {color} color 颜色值
			 */
			setTimeColor(color: string): void;

			/**
			 * 获取时间文字水平对齐方式
			 * @return {String} 水平对齐方式，值为：left|center|right
			 */
			getTimeAlign(): string;

			/**
			 * 设置时间文字水平对齐方式
			 * @param {String} align 水平对齐方式，值为：left|center|right
			 */
			setTimeAlign(align: string): void;

			/**
			 * 获取 hover 状态的时间文字颜色
			 * @return {color} 颜色值
			 */
			getHoverTimeColor(): string;

			/**
			 * 设置 hover 状态的时间文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverTimeColor(color: string): void;

			/**
			 * 获取禁用的时间文字颜色
			 * @return {color} 颜色值
			 */
			getDisabledTimeColor(): string;

			/**
			 * 设置禁用的时间文字颜色
			 * @param {color} color 颜色值
			 */
			setDisabledTimeColor(color: string): void;

			/**
			 * 获取 hover 状态的网格(日期、年份、月份)背景
			 * @return {Object} 背景
			 */
			getHoverGridBackground(): string | object;

			/**
			 * 设置 hover 状态的网格(日期、年份、月份)背景
			 * @param {Object} background 背景
			 */
			setHoverGridBackground(background: string | object): void;

			/**
			 * 获取 hover 状态的网格(日期、年份、月份)背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverGridBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 hover 状态的网格(日期、年份、月份)背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverGridBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取 hover 状态的网格(日期、年份、月份)背景
			 * @return {Object} 背景
			 */
			getSelectGridBackground(): string | object;

			/**
			 * 设置选中状态的网格(日期、年份、月份)背景
			 * @param {Object} background 背景
			 */
			setSelectGridBackground(background: string | object): void;

			/**
			 * 获取选中状态的网格(日期、年份、月份)背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectGridBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置选中状态的网格(日期、年份、月份)背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectGridBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取当前选中的日期值
			 * @return {Date}
			 */
			getValue(): Date | string;

			/**
			 * 设置日期值
			 * @param {Date} date
			 */
			setValue(date: Date | string): void;

			/**
			 * 获取小时列表组件
			 * @return {ht.ui.ListView}
			 */
			getHoursList(): ht.ui.ListView;

			/**
			 * 获取分钟列表组件
			 * @return {ht.ui.ListView}
			 */
			getMinutesList(): ht.ui.ListView;

			/**
			 * 获取秒列表组件
			 * @return {ht.ui.ListView}
			 */
			getSecondsList(): ht.ui.ListView;

			/**
			 * 获取确定和取消两个按钮的文本
			 * @return {Array}
			 */
			getButtonTexts(): Array<string>;

			/**
			 * 设置确定和取消两个按钮的文本
			 * @param {Array} texts 格式：['确定', '取消']
			 */
			setButtonTexts(texts: Array<string>): void;
		}

		/**
		 * 日期时间下拉模板
		 * @constructor
		 * @extends {ht.ui.DropDownTemplate}
		 */
		export class DateTimeDropDown extends DropDownTemplate {

		}

		/**
		 * 日期选择器组件；从组件从 ComboBox 继承并使用 ht.ui.DateTimeDropDown 作为下拉模板
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ComboBox}
		 * @example
		 * dateTimePicker = new ht.ui.DateTimePicker();
		 * dateTimePicker.setFormat('YYYY-MM-DD HH:mm');
		 * dateTimePicker.addPropertyChangeListener(function(e) {
		 *     if (e.property === 'value') {
		 *         console.log(e.newValue);
		 *     }
		 * });
		 * dateTimePicker.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class DateTimePicker extends ComboBox {
			/**
			 * 获取格式
			 * @return {String} 格式
			 */
			getFormat(): string;

			/**
			 * 设置格式
			 * @param {String} format 格式
			 */
			setFormat(format: string): void;
		}

		/**
		 * 日期时间范围下拉模板
		 * @constructor
		 * @extends {ht.ui.DropDownTemplate}
		 */
		export class DateRangeDropDown extends DropDownTemplate {
			/**
			 * 获取确定和取消两个按钮的文本
			 * @return {Array}
			 */
			getButtonTexts(): Array<string>;

			/**
			 * 设置确定和取消两个按钮的文本
			 * @param {Array} texts 格式：['确定', '取消']
			 */
			setButtonTexts(texts: Array<string>): void;

			/**
			 * 是否显示第二个日期面板(如果隐藏第二个日期面板意味着只显示第一个日期面板)
			 * @return {Boolean}
			 */
			isSecondPaneVisible(): boolean;

			/**
			 * 设置是否显示第二个日期面板(如果隐藏第二个日期面板意味着只显示第一个日期面板)
			 * @param {Boolean} secondPaneVisible
			 */
			setSecondPaneVisible(secondPaneVisible: boolean): void;

			/**
			 * 是否显示快速选择面板
			 * @return {Boolean}
			 */
			isShortcutVisible(): boolean;

			/**
			 * 设置是否显示快速选择面板
			 * @param {Boolean} shortcutVisible
			 */
			setShortcutVisible(shortcutVisible: boolean): void;

			/**
			 * 获取快速选择配置
			 * @return {Object}
			 */
			getShortcuts(): object;

			/**
			 * 设置快速选择配置
			 * @param {Object} shortcuts 示例：{ '最近一周': function() { var startDate = new Date(); startDate.setDate(startDate.getDate() - 7); return [startDate, new Date()];} }
			 */
			setShortcuts(shortcuts: object): void;
		}

		/**
		 * 日期时间范围选择器组件；从组件从 ComboBox 继承并使用 ht.ui.DateRangeDropDown 作为下拉模板
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ComboBox}
		 * @example
		 * dateRangePicker = new ht.ui.DateRangePicker();
		 * dateRangePicker.setFormat('YYYY-MM-DD HH:mm');
		 * dateRangePicker.addPropertyChangeListener(function(e) {
		 *     if (e.property === 'value') {
		 *         console.log(e.newValue);
		 *     }
		 * });
		 * dateRangePicker.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class DateRangePicker extends ComboBox {
			/**
			 * 设置日期值
			 * @param {String|Array} value 日期值，格式示例：'2018-01-01 ~ 2019-01-01' 或者 [startDate, endDate]
			 * @param value 
			 */
			setValue(value: string | Date | Array<string | Date>): void;

			/**
			 * 返回开始日期对象和结束日期对象组成的数组
			 * @return {Array} 格式为：[startDate, endDate]
			 */
			getDateValue(): Array<Date>;

			/**
			 * 获取日期格式
			 * @return {String} 日期格式
			 */
			getFormat(): string;

			/**
			 * 设置日期格式
			 * @param {String} format 日期格式
			 */
			setFormat(format: string): void;
		}

		/**
		 * 颜色选择面板
		 * 样式属性(不含从父类继承)：labelColor, labelFont, sliderColor, inputColor, inputBackground, inputBorderColor, inputFont, previewBorderColor, alphaEditable
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class ColorPane extends View {
			/**
			 * 获取文字颜色
			 * @return {color} 颜色值
			 */
			getLabelColor(): string;

			/**
			 * 获取文字字体
			 * @return {String} 字体
			 */
			getLabelFont(): string;

			/**
			 * 获取拉条颜色
			 * @return {color} 颜色值
			 */
			getSliderColor(): string;

			/**
			 * 获取输入框的文字颜色
			 * @return {color} 颜色值
			 */
			getInputColor(): string;

			/**
			 * 获取输入框的文字字体
			 * @return {String} 字体
			 */
			getInputFont(): string;

			/**
			 * 获取输入框的背景
			 * @return {String} 输入框的背景
			 */
			getInputBackground(): string;

			/**
			 * 获取输入框的边框颜色
			 * @return {color} 颜色值
			 */
			getInputBorderColor(): string;

			/**
			 * 获取预览框的边框颜色
			 * @return {color} 颜色值
			 */
			getPreviewBorderColor(): string;

			/**
			 * 获取配置颜色
			 * @return {Object} 颜色配置
			 */
			getPaletteColors(): object;

			/**
			 * 判断是否启用透明度编辑
			 * @return {Boolean} 是否启用透明度编辑
			 */
			isAlphaEditable(): boolean;

			/**
			 * 判断颜色组名下拉框是否可见
			 * @return {Boolean}
			 */
			isColorNameVisible(): boolean;

			/**
			 * 获取选中的颜色值
			 * @return {color} 颜色值，格式为 "rgba(r, g, b, a)"
			 */
			getValue(): string;

			/**
			 * 设置文字颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置文字字体
			 * @param {String} font 文字字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置拉条颜色
			 * @param {color} color 颜色值
			 */
			setSliderColor(color: string): void;

			/**
			 * 设置输入框的文字颜色
			 * @param {color} color 颜色值
			 */
			setInputColor(color: string): void;

			/**
			 * 设置输入框的文字字体
			 * @param {String} font 字体
			 */
			setInputFont(font: string): void;

			/**
			 * 设置输入框的背景
			 * @param {String} background 输入框的背景；这个值被设置到遮罩 input 的 background 样式上，因此可以使用所有 CSS 支持的 background 类型
			 */
			setInputBackground(background: string): void;

			/**
			 * 设置输入框的边框颜色值
			 * @param {color} color 颜色值
			 */
			setInputBorderColor(color: string): void;

			/**
			 * 设置预览框的边框颜色
			 * @param {color} color 颜色值
			 */
			setPreviewBorderColor(color: string): void;

			/**
			 * 设置颜色值
			 * @param {color} value 颜色值，格式为 "rgba(r, g, b, a)"
			 */
			setValue(value: string): void;

			/**
			 * 设置是否启用透明度编辑
			 * @param {Boolean} enabled 是否启用透明度编辑
			 */
			setAlphaEditable(enabled: boolean): void;

			/**
			 * 设置颜色组名下拉框是否可见
			 * @param {Boolean} visible
			 */
			setColorNameVisible(visible: boolean): void;

			/**
			 * 设置配置颜色
			 * @param {Object} colors 格式：{
			 *           'MyColors': [[null, '#F6D897', '#F2BF40', '#F8AC19', '#986B22', '#215D54', '#25834C', '#24D098'],
			 *           ['#F3C0C9', '#BB6765', '#B24A5B', '#8D384D', '#A83A39', '#205586', '#3DABDD', '#A4D9DF']]
			 *       }
			 */
			setPaletteColors(colors: object): void;
		}

		/**
		 * 颜色选择器组件；从组件从 ComboBox 继承并使用 ht.ui.ColorDropDown 作为下拉模板
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ComboBox}
		 * @example
		 * colorPicker = new ht.ui.ColorPicker();
		 * colorPicker.addPropertyChangeListener(function(e) {
		 *     if (e.property === 'value') {
		 *         console.log(e.newValue);
		 *     }
		 * });
		 * colorPicker.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class ColorPicker extends ComboBox {
			/**
			 * 获取预览背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getPreviewBackground(): string | object;

			/**
			 * 获取预览背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getPreviewBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置预览背景；可以是颜色或者图片等
			 * @param {Object} previewBackground 背景
			 */
			setPreviewBackground(previewbackground: string | object): void;

			/**
			 * 设置预览背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景 Drawable
			 */
			setPreviewBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取颜色值在下拉框中的显示方式
			 * @return {String} 颜色值的显示方式
			 */
			getValueMode(): string;

			/**
			 * 设置颜色值在下拉框中的显示方式
			 * @param {String} mode 颜色值的显示方式
			 */
			setValueMode(mode: string): void;
		}

		/**
		 * 级联下拉框；从组件从 ComboBox 继承并使用 ht.ui.CascadeDropDown 作为下拉模板；
		 * 下拉模板组件为 ht.ui.TabLayout，样式名为被设置为 cascadedropdown，使用 style 机制配合这个样式名可实现自定义外观
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ComboBox}
		 * @example
		 * cmb = new ht.ui.CascadeComboBox();
		 * cmb.setDatas({
		 *      childrenTitle: '省份',
		 *      children: [
		 *          {
		 *              label: '北京',
		 *              childrenTitle: '区',
		 *              children: [
		 *                  { label: '东城区' },
		 *                  { label: '西城区' }
		 *              ]
		 *          },
		 *          {
		 *              label: '山东',
		 *              childrenTitle: '市',
		 *              children: [
		 *                  { label: '济南市' },
		 *                  { label: '青岛市' }
		 *              ]
		 *          }
		 *      ]
		 * });
		 * cmb.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class CascadeComboBox extends ComboBox {
			/**
			 * 获取显示属性之间的分隔符
			 */
			getDisplaySeparator(): void;

			/**
			 * 设置显示属性之间的分隔符
			 * @param {String} separator 分隔符
			 */
			setDisplaySeparator(separator: string): void;

			/**
			 * 获取延迟加载器
			 * @return {Object}
			 */
			getLoader(): {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			};

			/**
			 * 设置延迟加载器
			 * @param {Object} loader
			 * @example // 示例：
			 * cmb.setLoader({
			 * 	load: function(data, callback) {
			 * 		// 展开此数据元素时回调，用于加载子元素
			 *      var children = [...]; // 根据 data 加载子元素
			 * 
			 *      callback(children); // 调用回调函数，通知组件更新
			 * 	},
			 * 	isLoaded: function(data) {
			 * 		// 返回子结点是否已加载
			 *      return false;
			 * 	}
			 * });
			 */
			setLoader(loader: {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			}): void;
		}

		/**
		 * 进度条组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 * @example
		 * progressBar = new ht.ui.ProgressBar();
		 * progressBar.setBar('rgb(232, 237, 242)');
		 * progressBar.setSelectBar('rgb(26, 188, 156)');
		 * progressBar.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class ProgressBar extends View {
			/**
			 * 获取进度条背景，可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getBar(): string | object;

			/**
			 * 获取进度条背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getBarDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取前景(即进度覆盖区域)，可以是颜色或者图片等
			 * @return {Object} 前景
			 */
			getSelectBar(): string | object;

			/**
			 * 获取前景(即进度覆盖区域)的 Drawable 对象，可以是颜色或者图片等
			 * @return {ht.ui.drawable.Drawable} 前景
			 */
			getSelectBarDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取进度起始值
			 * @return {Number} 起始值
			 */
			getMin(): number;

			/**
			 * 获取进度结束值
			 * @return {Number} 结束值
			 */
			getMax(): number;

			/**
			 * 获取当前进度值
			 * @return {Number} 进度值
			 */
			getValue(): number;

			/**
			 * 获取进度条显示方向
			 * @return {String} 显示方向，值可能为：'horizontal'|'vertical'
			 */
			getOrientation(): string;

			/**
			 * 是否是不确定模式；在不确定模式下，前景条的尺寸固定，位置跟随 value 变化；正常模式下，前景条的尺寸随着 value 变化增长或减小
			 * @return {Boolean} 是否是不确定模式
			 */
			isIndeterminate(): boolean;

			/**
			 * 获取不确定模式下，前景条的尺寸；此值如果小于 1，表示百分比；大于 1 表示固定尺寸
			 * @return {Number} 尺寸值
			 */
			getFixedSize(): number;

			/**
			 * 是否裁切前景条；如果裁切，则在整个进度条范围内绘制前景条，并将其裁切只显示前景条范围内的内容；否则在前景条范围内绘制完整的进度条
			 * @return {Boolean} 是否裁切前景条
			 */
			isClipSelectBar(): boolean;

			/**
			 * 是否显示百分比文字
			 * @return {Boolean} 是否显示百分比
			 */
			isPercentTextVisible(): boolean;

			/**
			 * 获取百分比文字字体
			 * @return {String} 百分比文字字体
			 */
			getPercentTextFont(): string;

			/**
			 * 获取百分比文字颜色
			 * @return {color} 百分比文字颜色
			 */
			getPercentTextColor(): string;

			/**
			 * 计算百分比并返回百分比文字；可重写返回自定义的文字格式
			 * @return {String} 百分比文字
			 */
			figurePercentText(): string;

			/**
			 * 设置进度条背景，可以是颜色或者图片等
			 * @param {Object} bar 背景
			 */
			setBar(bar: string | object): void;

			/**
			 * 设置进度条背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setBarDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置前景(即进度覆盖区域)，可以是颜色或者图片等
			 * @param {Object} selectBar 前景
			 */
			setSelectBar(selectBar: string | object): void;

			/**
			 * 设置前景(即进度覆盖区域)的 Drawable 对象，可以是颜色或者图片等
			 * @param {ht.ui.drawable.Drawable} drawable 前景
			 */
			setSelectBarDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置进度起始值
			 * @param {Number} min 起始值
			 */
			setMin(min: number): void;

			/**
			 * 设置进度结束值
			 * @param {Number} max 结束值
			 */
			setMax(max: number): void;

			/**
			 * 设置当前进度值
			 * @param {Number} value 进度值
			 */
			setValue(value: number): void;

			/**
			 * 设置进度条显示方向
			 * @param {String} orientation 显示方向，可选值为：'horizontal'|'vertical'
			 */
			setOrientation(mode: string): void;

			/**
			 * 设置不确定模式
			 * @param {Boolean} indeterminate 不确定模式；在不确定模式下，前景条的尺寸固定，位置跟随 value 变化；正常模式下，前景条的尺寸随着 value 变化增长或减小
			 */
			setIndeterminate(indeterminate: boolean): void;

			/**
			 * 设置不确定模式下，前景条的尺寸；此值如果小于 1，表示百分比；大于 1 表示固定像素尺寸
			 * @param {Number} fixedSize 尺寸值
			 */
			setFixedSize(fixedSize: number): void;

			/**
			 * 设置是否裁切前景条；如果裁切，则在整个进度条范围内绘制前景条，并将其裁切只显示前景条范围内的内容；否则在前景条范围内绘制完整的进度条
			 * @param {Boolean} clipSelectBar 是否裁切前景条
			 */
			setClipSelectBar(clipSelectBar: boolean): void;

			/**
			 * 设置是否显示百分比文字
			 * @param {Boolean} visible 是否显示百分比
			 */
			setPercentTextVisible(visible: boolean): void;

			/**
			 * 设置百分比文字字体
			 * @param {String} font 百分比文字字体
			 */
			setPercentTextFont(font: string): void;

			/**
			 * 设置百分比文字颜色
			 * @param {color} color 百分比文字颜色
			 */
			setPercentTextColor(color: string): void;

			/**
			 * 获取工具提示文本内容
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;

			/**
			 * 绘制进度条背景
			 * @param {ht.ui.drawable.Drawable} drawable 背景 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawBar(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制进度条前景
			 * @param {ht.ui.drawable.Drawable} drawable 前景 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawSelectBar(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制百分比文本
			 * @param {String} text 文本内容
			 * @param {String} font 字体
			 * @param {color} color 文字颜色
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawPercentText(text: string, font: string, color: string, x: number, y: number, width: number, height: number): void;
		}

		/**
		 * 拉条组件
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 * @example
		 * slider = new ht.ui.Slider();
		 * slider.setBar('rgb(232, 237, 242)');
		 * slider.setSelectBar('rgb(26, 188, 156)');
		 * slider.addToDOM(window, {x: 10, y: 20, width: 120, height: 26});
		 */
		export class Slider extends View {
			/**
			 * 获取拉条背景，可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getBar(): string | object;

			/**
			 * 获取拉条背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getBarDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取拉条前景(即进度覆盖区域)，可以是颜色或者图片等
			 * @return {Object} 前景
			 */
			getSelectBar(): string | object;

			/**
			 * 获取拉条前景(即进度覆盖区域)的 Drawable 对象，可以是颜色或者图片等
			 * @return {ht.ui.drawable.Drawable} 前景
			 */
			getSelectBarDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取拉条起始值
			 * @return {Number} 起始值
			 */
			getMin(): number;

			/**
			 * 获取拉条结束值
			 * @return {Number} 结束值
			 */
			getMax(): number;

			/**
			 * 获取当前值
			 * @return {Number} 值
			 */
			getValue(): number;

			/**
			 * 获取拖拽滑块时的步进值
			 * @return {Number} 步进值
			 */
			getStep(): number;

			/**
			 * 获取拉条显示方向
			 * @return {String} 显示方向，值可能为：'horizontal'|'vertical'
			 */
			getOrientation(): string;

			/**
			 * 是否是即时模式；在这种模式下，拖拽滑块过程中 value 属性变化事件会一直被派发，否则只有拖拽结束时才被派发
			 * @return {Boolean} 是否是即时模式
			 */
			isInstant(): boolean;

			/**
			 * 获取滑块宽度
			 * @return {Number} 宽度值
			 */
			getThumbWidth(): number;

			/**
			 * 获取滑块高度
			 * @return {Number} 高度值
			 */
			getThumbHeight(): number;

			/**
			 * 获取滑块状态，值可能为：'normal'|'hover'|'active'
			 * @return {Number} 高度值
			 */
			getThumbState(): number;

			/**
			 * 获取拉条背景的尺寸(水平显示方式的高度，垂直显示方式的宽度)
			 * @return {Number} 尺寸
			 */
			getBarThickness(): number;

			/**
			 * 获取正常状态下滑块样式，可以是颜色或者图片等
			 * @return {Object} 滑块样式
			 */
			getThumb(): string | object;

			/**
			 * 获取 hover 状态下的滑块样式
			 * @return {Object} 滑块样式
			 */
			getHoverThumb(): string | object;

			/**
			 * 获取 active 状态下的滑块样式
			 * @return {Object} 滑块样式
			 */
			getActiveThumb(): string | object;

			/**
			 * 获取正常状态下滑块样式的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 滑块样式
			 */
			getThumbDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的滑块样式的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 滑块样式
			 */
			getHoverThumbDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 active 状态下的滑块样式样式
			 * @return {ht.ui.drawable.Drawable} 滑块样式
			 */
			getActiveThumbDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取滑块样式的 Drawable 对象；此函数根据滑块的状态(normal、hover、active) 返回相应的 Drawable，如：hover 状态下返回 getHoverThumbDrawable()
			 * @param {String} [state] 状态，如果未指定，使用 slider.getThumbState()
			 * @return {ht.ui.drawable.Drawable} 滑块样式
			 */
			getCurrentThumbDrawable(state?: string): ht.ui.drawable.Drawable;

			/**
			 * 判断是否点击中滑块
			 * @param {Event} event 事件对象
			 * @return {Boolean} 是否点击中滑块
			 */
			thumbHitTest(event: object): boolean;

			/**
			 * 绘制拉条背景
			 * @param {ht.ui.drawable.Drawable} drawable 背景 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawBar(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制拉条前景
			 * @param {ht.ui.drawable.Drawable} drawable 前景 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {Number} clipX 裁剪范围 x 坐标
			 * @param {Number} clipY 裁剪范围 y 坐标
			 * @param {Number} clipWidth 裁剪范围的宽度
			 * @param {Number} clipHeight 裁剪范围的高度
			 */
			drawSelectBar(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, clipX: number, clipY: number, clipWidth: number, clipHeight: number): void;

			/**
			 * 绘制滑块
			 * @param {ht.ui.drawable.Drawable} drawable 滑块样式 Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawThumb(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 设置拉条背景，可以是颜色或者图片等
			 * @param {Object} bar 背景
			 */
			setBar(bar: string | object): void;

			/**
			 * 设置拉条背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setBarDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置拉条前景(即进度覆盖区域)，可以是颜色或者图片等
			 * @param {Object} selectBar 前景
			 */
			setSelectBar(selectBar: string | object): void;

			/**
			 * 设置拉条前景(即进度覆盖区域)的 Drawable 对象，可以是颜色或者图片等
			 * @param {ht.ui.drawable.Drawable} drawable 前景
			 */
			setSelectBarDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置拉条起始值
			 * @param {Number} min 起始值
			 */
			setMin(min: number): void;

			/**
			 * 设置拉条结束值
			 * @param {Number} max 结束值
			 */
			setMax(max: number): void;

			/**
			 * 设置拉条当前值
			 * @param {Number} value 拉条的值
			 */
			setValue(value: number): void;

			/**
			 * 设置拖拽滑块时的步进值
			 * @param {Number} step 步进值
			 */
			setStep(step: number): void;

			/**
			 * 设置拉条显示方向
			 * @param {String} orientation 显示方向，可选值为：'horizontal'|'vertical'
			 */
			setOrientation(orientation: string): void;

			/**
			 * 设置即时模式；在这种模式下，拖拽滑块过程中 value 属性变化事件会一直被派发，否则只有拖拽结束时才被派发
			 * @param {Boolean} instant 是否是即时模式
			 */
			setInstant(instant: boolean): void;

			/**
			 * 设置滑块宽度
			 * @param {Number} width 宽度值
			 */
			setThumbWidth(width: number): void;

			/**
			 * 设置滑块高度
			 * @param {Number} height 高度值
			 */
			setThumbHeight(height: number): void;

			/**
			 * 设置拉条背景的尺寸
			 * @param {Number} thickness 尺寸值：水平显示方式的高度，垂直显示方式的宽度
			 */
			setBarThickness(thickness: number): void;

			/**
			 * 设置正常状态下滑块样式，可以是颜色或者图片等
			 * @param {Object} thumb 滑块样式
			 */
			setThumb(thumb: string | object): void;

			/**
			 * 设置 hover 状态下的滑块样式
			 * @param {Object} thumb 滑块样式
			 */
			setHoverThumb(thumb: string | object): void;

			/**
			 * 设置 active 状态下的滑块样式
			 * @param {Object} thumb 滑块样式
			 */
			setActiveThumb(thumb: string | object): void;

			/**
			 * 设置正常状态下滑块样式的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 滑块样式
			 */
			setThumbDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的滑块样式的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 滑块样式
			 */
			setHoverThumbDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 active 状态下的滑块样式样式
			 * @param {ht.ui.drawable.Drawable} drawable 滑块样式
			 */
			setActiveThumbDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取工具提示文本内容
			 * @param {Event} e 鼠标事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(event: MouseEvent | TouchEvent): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;
		}

		/**
		 * 列表组件，用列表的方式呈现 DataModel 中的数据
		 * @param {ht.DataModel|Object} dataModel 绑定的数据模型或属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class ListView extends View {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 是否允许拖拽平移
			 * @return {Boolean} 是否允许拖拽平移
			 */
			isPannable(): boolean;

			/**
			 * 是否启用拖拽
			 * @return {Boolean} 是否启用拖拽
			 */
			isDragEnabled(): boolean;

			/**
			 * 判断节点是否可以拖动；默认返回 true(即所有的节点都可以拖动)，可重写将某些节点设为不可拖动
			 * @param {ht.Data} data 要拖动的节点
			 * @param {ht.List} selection 当前选中的节点
			 * @param {Event} event DOM 事件对象
			 * @return {Boolean} 节点是否可以拖动
			 */
			isDraggable(data: ht.Data, selection: ht.List, event: object): boolean;

			/**
			 * 是否接受拖拽
			 * @return {Boolean} 是否接受拖拽
			 */
			isDropEnabled(): boolean;

			/**
			 * 接受拖拽数据；可重写此函数，根据拖拽事件加业务判断是否接受拖拽数据
			 * @param {Event} event 拖拽事件，格式为：{source: source, target: target, data: data, kind: 'dragEnter', nativeEvent: event}
			 */
			acceptDrop(event: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}): void;

			/**
			 * 处理拖拽数据
			 * <url>
			 * 如果数据来自自身，则调整节点顺序
			 * 如果数据来自其它 List，则将节点移动到本组件中（其它列表中删除）
			 * 如果来自其它类型的组件，需要重写此函数处理
			 * </ul>
			 * @param {Event} e 拖拽事件对象，格式为：{source: source, target: target, data: data, kind: 'dragCompleted', nativeEvent: event}
			 * @param {Object} datas 节点列表或拖拽数据
			 * @param {String} refType 拖拽目标相对在 refData 的位置(up、down、append)，一般无需关心此参数
			 * @param {ht.Data} refData 拖拽目标相对定位的节点，一般无需关心此参数
			 */
			handleDrop(dragEvent: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}, datas: ht.Data | Array<ht.Data>, refType: string, refData: ht.Data): void;

			/**
			 * 当用户点击鼠标时，会调用此函数将数据行选中；可重写此函数实现选中过滤功能，比如点击在某些区域不要选中
			 * @param {Event} e 鼠标事件对象
			 * @param {ht.Data} data 要选中的数据行
			 */
			handleSelect(e: MouseEvent | TouchEvent, data: ht.Data): void;

			/**
			 * 获取拖拽提示线颜色
			 * @return {color} 颜色值
			 */
			getDropLineColor(): string;

			/**
			 * 获取行缩进
			 * @return {Number} 缩进值
			 */
			getRowIndent(): number;

			/**
			 * 获取计算 preferredSize 时要限制的数据行数
			 * @return {Number} 限制行数
			 */
			getPreferredSizeRowCountLimit(): number;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置是否允许拖拽平移
			 * @param {Boolean} pnnable 垂直滚动值
			 */
			setPannable(pannable: boolean): void;

			/**
			 * 设置是否启用拖拽
			 * @param {Boolean} enabled 是否启用拖拽
			 */
			setDragEnabled(enabled: boolean): void;

			/**
			 * 设置是否接受拖拽
			 * @param {Boolean} enabled 是否接受拖拽
			 */
			setDropEnabled(enabled: boolean): void;

			/**
			 * 设置拖拽提示线颜色
			 * @param {color} color 颜色值
			 */
			setDropLineColor(color: string): void;

			/**
			 * 设置行缩进值
			 * @param {Number} indent 缩进值
			 */
			setRowIndent(indent: number): void;

			/**
			 * 设置计算 preferredSize 时要限制的数据行数；例如参数为 10，表示根据前 10 行数据的高度计算 preferredHeight
			 * @param {Number} limit 限制行数
			 */
			setPreferredSizeRowCountLimit(limit: number): void;

			/**
			 * 生成拖拽图片
			 * @param {ht.Data} data 开始拖拽的节点
			 * @param {ht.List} selection 开始拖拽时选中的节点列表
			 * @return {HTMLCanvasElement|HTMLImageElement|HTVector|String} 图片，可以是 Canvas 对象、Image 对象、矢量对象或注册的图片名称
			 */
			createDragImage(data: ht.Data, selection: ht.List): string | object;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取工具提示文本内容，默认取出鼠标下的数据元素 data，然后返回 data.getToolTip()
			 * @param {Event} e 事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(e: object): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;

			/**
			 * 增加底层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，底层绘制器绘制在组件最下面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * listView.addBottomPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 增加顶层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，顶层绘制器绘制在组件最上面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * listView.addTopPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 * @param painter 
			 */
			addTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 获取或设置数据模型，没有参数时相当于 {@link ht.ui.ListView#getDataModel getDataModel}，有参数时相当于 {@link ht.ui.ListView#setDataModel setDataModel}
			 * @param {ht.DataModel} [dataModel] 数据模型
			 * @return {ht.DataModel} dataModel
			 */
			dm(dataModel?: ht.DataModel): ht.DataModel;

			/**
			 * 绘制数据元素的图标
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制数据元素的文本；注意：label 没有 width 参数限制
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} height 绘制范围的高度
			 */
			drawLabel(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, height: number): void;

			/**
			 * 绘制行内容，默认调用 drawIcon 和 drawLabel，如果返回值为 DOM 对象，则使用该 DOM 元素作为渲染器
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} selected 数据元素是否选中
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @return {HTMLElement} DOM 渲染器
			 */
			drawRow(g: CanvasRenderingContext2D, data: ht.Data, selected: boolean, x: number, y: number, width: number, height: number): void | ht.View | HTMLElement;

			/**
			 * 绘制行背景，默认仅在选中行时填充选中背景以及 hover 时填充 hover 背景，可重写自定义
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawRowBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 获取数据元素图标的染色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('body.color')
			 */
			getBodyColor(data: ht.Data): string;

			/**
			 * 获取数据元素图标的边框色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('border.color')
			 */
			getBorderColor(data: ht.Data): string;

			/**
			 * 获取选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOnIcon(): string | object;

			/**
			 * 获取选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOnIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOffIcon(): string | object;

			/**
			 * 获取非选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOffIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 传入逻辑坐标点或者交互事件对象，返回坐标下的数据元素
			 * @param {Object|Event} pointOrEvent 逻辑坐标点或交互事件对象(如鼠标事件对象)
			 * @return {ht.Data} 坐标下的数据元素
			 */
			getDataAt(pointOrEvent: MouseEvent | TouchEvent | {
				x: number,
				y: number,
				[propName: string]: any
			}): ht.Data;

			/**
			 * 获取编辑器，可重写根据不同的数据元素返回不同的编辑器
			 * @param {ht.Data} [data] 数据元素
			 * @return {String|function} 编辑器类或类名
			 */
			getEditorClass(data?: ht.Data): string | Function;

			/**
			 * 获取绑定的数据模型
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取当前可见区域的结束行索引
			 * @return {Number} 索引
			 */
			getEndRowIndex(): number;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数获取 focus 状态数据元素
			 * @return {ht.Data} 数据元素
			 */
			getFocusData(): ht.Data;

			/**
			 * 获取 hover 状态的数据元素
			 * @return {ht.Data} 数据元素
			 */
			getHoverData(): ht.Data;

			/**
			 * 获取数据元素对应的图标，默认返回 data.getIcon()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 图标
			 */
			getIcon(data: ht.Data): string;

			/**
			 * 返回图标之间的距离
			 * @return {Number} 距离值
			 */
			getIconGap(): number;

			/**
			 * 返回数据元素的图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回数据元素的图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取数据元素显示的文本，默认返回 data.toLabel()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 文本内容
			 */
			getLabel(data: ht.Data): string;

			/**
			 * 获取数据元素的文本颜色
			 * @return {color} 颜色值
			 */
			getLabelColor(): string;

			/**
			 * 获取 hover 状态下文本的颜色
			 * @return {color} 颜色值
			 */
			getHoverLabelColor(): string;

			/**
			 * 获取选中文本的颜色
			 * @return {color} 颜色值
			 */
			getSelectLabelColor(): string;

			/**
			 * 获取不可选中的文本颜色
			 * @return {color} 颜色值
			 */
			getUnselectLabelColor(): string;

			/**
			 * 获取数据元素的文本颜色，默认实现根据选中状态返回 labelColor 或 hoverLabelColor 或 selectLabelColor，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getCurrentLabelColor(data: ht.Data): string;

			/**
			 * 获取数据元素的文本字体，可重写自定义
			 * @return {String} 文本字体
			 */
			getLabelFont(): string;

			/**
			 * 获取当前显示的数据元素集合，该集合已被排序和过滤
			 * @return {ht.List}
			 */
			getRowDatas(): ht.List;

			/**
			 * 获取行高
			 * @return {Number} 行高
			 */
			getRowHeight(): number;

			/**
			 * 获取行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @return {function} 行高函数
			 */
			getRowHeightFunc(): (data: ht.Data) => number;

			/**
			 * 获取数据元素的索引
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 索引值
			 */
			getRowIndex(data: ht.Data): number;

			/**
			 * 获取行线颜色
			 * @return {color} 颜色值
			 */
			getRowLineColor(): string;

			/**
			 * 返回总行数
			 * @return {Number} 行数
			 */
			getRowSize(): number;

			/**
			 * 获取选择过滤器函数
			 * @return {function} 选择过滤器函数
			 */
			getSelectableFunc(): (data: ht.Data) => boolean;

			/**
			 * 获取行选中背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectRowBackground(): string | object;

			/**
			 * 获取行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断在 check 模式下，是否点击中了 check 区域
			 * @param {Event} e 事件对象
			 * @return {Boolean} 是否点击中 check 区域
			 */
			checkHitTest(e: object): boolean;

			/**
			 * 选中指定数据元素的前一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectPrevious(view: ht.Data): void;

			/**
			 * 选中指定数据元素的后一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectNext(view: ht.Data): void;

			/**
			 * 获取选中模型
			 * @return {ht.SelectionModel}
			 */
			getSelectionModel(): ht.SelectionModel;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: ht.Data, b: ht.Data) => boolean;

			/**
			 * 获取当前可见区域的起始行索引
			 * @return {Number} 索引值
			 */
			getStartRowIndex(): number;

			/**
			 * 获取可见过滤器函数
			 * @return {function} 可见过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas
			 */
			invalidateModel(): void;

			/**
			 * 选中数据元素时，是否自动平移组件以确保该元素出现在可见区域内
			 * @return {Boolean}
			 */
			isAutoMakeVisible(): boolean;

			/**
			 * 是否是 check 模式
			 * @return {Boolean} 是否是 check 模式
			 */
			isCheckMode(): boolean;

			/**
			 * 判断行线是否可见，默认为 true
			 * @return {Boolean} 行线是否可见
			 */
			isRowLineVisible(): boolean;

			/**
			 * 判断数据元素是否可被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否可被选中
			 */
			isSelectable(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isSelected(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否可编辑，可重写自定义
			 * @param {Event} e 交互事件
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可编辑
			 */
			isDataEditable(e: object, data?: ht.Data): boolean;

			/**
			 * 开始编辑数据，可以调用这个函数手动启动编辑
			 * @param {ht.Data} data 数据元素
			 * @param {String|Class|ht.ui.editor.Editor} editor 编辑器类或类名或实例
			 */
			beginEdit(data: ht.Data, editor: string | Function | ht.ui.editor.Editor): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑
			 * @param {Boolean} setValue 是否将 Editor 中的值同步到模型中，如果为 false，Editor 中的值被丢弃
			 */
			endEdit(setValue: boolean): void;

			/**
			 * 结束编辑后调用此函数将编辑器的值赋到节点属性中，默认修改节点的 name 属性，可重写此函数设置到自定义的属性上
			 * @param {Object} value 值
			 * @param {ht.Data} data 正在编辑的节点
			 */
			setDataValue(value: any, data: ht.Data): void;

			/**
			 * 是否正在编辑数据
			 * @return {Boolean} 正在编辑数据
			 */
			isEditing(): boolean;

			/**
			 * 获取编辑器
			 * @return {ht.ui.editor.Editor} 编辑器实例
			 */
			getEditor(): ht.ui.editor.Editor;

			/**
			 * 判断是否启用编辑
			 * @return {Boolean} 是否可编辑
			 */
			isEditable(): boolean;

			/**
			 * 根据 id 判断数据元素是否被选中
			 * @param {String|Number} id 数据元素 id
			 * @return {Boolean} 是否被选中
			 */
			isSelectedById(id: string | number): boolean;

			/**
			 * 当前组件是否共享选中模型
			 * @return {Boolean}
			 */
			isSelectionModelShared(): boolean;

			/**
			 * 判断数据元素是否可见；如果参数为空，表示当前组件是否可见
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可见
			 */
			isVisible(data?: ht.Data): boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas，{@link ht.ui.ListView#invalidateModel invalidateModel} 的缩写
			 */
			ivm(): void;

			/**
			 * 平移组件以确保数据元素在可见区域内
			 * @param {ht.Data} data 数据元素
			 */
			makeVisible(data: ht.Data): void;

			/**
			 * 数据元素被点击时回调，可重写做后续处理
			 * @param {ht.Data} data 被点击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataClicked(data: ht.Data, e: object): void;

			/**
			 * 数据元素被双击时回调，可重写做后续处理
			 * @param {ht.Data} data 双击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataDoubleClicked(data: ht.Data, e: object): void;

			/**
			 * 删除底层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 删除所有选中的数据元素
			 */
			removeSelection(): void;

			/**
			 * 删除顶层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 平移(滚动)组件至指定的行
			 * @param {Number} index 行索引
			 */
			scrollToIndex(index: number): void;

			/**
			 * 选中所有数据元素
			 */
			selectAll(): void;

			/**
			 * 设置当选中数据元素，是否自动平移(滚动)组件以确保该数据元素出现在可见区域内
			 * @param {Boolean} v 是否自动显示选中的数据元素
			 */
			setAutoMakeVisible(v: boolean): void;

			/**
			 * 设置 check 模式
			 * @param {Boolean} checkMode 是否是 check 模式
			 */
			setCheckMode(checkMode: boolean): void;

			/**
			 * 设置绑定的数据模型
			 * @param {ht.DataModel} dataModel 数据模型
			 */
			setDataModel(dataModel: ht.DataModel): void;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数设置 focus 状态数据元素
			 * @param {ht.Data} data 数据元素
			 */
			setFocusData(data: ht.Data): void;

			/**
			 * 根据 id 设置 focus 的数据元素
			 * @param {String|Number} id 数据元素的id
			 */
			setFocusDataById(id: string | number): void;

			/**
			 * 设置数据元素的文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置 hover 状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置选中状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setSelectLabelColor(color: string): void;

			/**
			 * 设置不可选中的文字颜色
			 * @param {color} color 颜色值
			 */
			setUnselectLabelColor(color: string): void;

			/**
			 * 设置数据元素的文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置行高
			 * @param {Number} height 高度值
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置行线颜色
			 * @param {color} color 颜色值
			 */
			setRowLineColor(color: string): void;

			/**
			 * 设置行线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRowLineVisible(visible: boolean): void;

			/**
			 * 设置选择过滤器函数
			 * @param {function} func 过滤器函数
			 */
			setSelectableFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 设置行选中背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setSelectRowBackground(background: string | object): void;

			/**
			 * 设置行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置组件是否共享选中模型
			 * @param {Boolean} v 是否共享选中模型
			 */
			setSelectionModelShared(v: boolean): void;

			/**
			 * 设置排序函数
			 * @param {function} func 排序函数
			 */
			setSortFunc(func: (a: ht.Data, b: ht.Data) => boolean): void;

			/**
			 * 设置可见过滤器
			 * @param {function} func 过滤器函数
			 */
			setVisibleFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 获取选中模型，{@link ht.ui.ListView#getSelectionModel getSelectionModel}的缩写
			 * @return {ht.SelectionModel}
			 */
			sm(): ht.SelectionModel;

			/**
			 * 设置选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOnIcon(icon: string | object): void;

			/**
			 * 设置选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOnIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOffIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOffIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置编辑器
			 * @param {String|function} editorClass 编辑器类或类名
			 */
			setEditorClass(editorClass: string | Function): void;

			/**
			 * 设置是否可编辑
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @param {function} func 行高函数
			 * @example
			 * list.setRowHeightFunc(function(data) {
			 * 		if (data.getId() === 1) return 50;
			 * 		else return 24;
			 * });
			 */
			setRowHeightFunc(func: (data: ht.Data) => number): void;

			/**
			 * 设置图标之间的距离
			 * @param {Number} gap 距离值
			 */
			setIconGap(gap: number): void;

			/**
			 * 设置数据元素的图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置数据元素的图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 获取编辑组件的属性，默认返回 data.s('editorViewProperties')
			 * @param {ht.Data} 数据元素
			 */
			getEditorViewProperties(data: ht.Data): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}]
			 */
			setDatas(datas: Array<object>): void;

			/**
			 * 获取编辑器验证函数
			 * @return {Function} 数据验证函数
			 */
			getEditorValidator(): Function;

			/**
			 * 设置编辑器验证函数
			 * @param {Function} validator 数据验证函数，格式为：function(olodValue, newValue, data, [column], editor, editorView, endEdit) {}
			 * 其中最后一个参数 endEdit 表示是否要结束编辑，为 false 表示用户不打算结束编辑(比如假设 StringEditor 中文本框的 instant 为 true，每输入一个字符都会用 validator 验证且 endEdit 参数为 fale)
			 * 返回值为 true 表示 newValue 格式合法
			 * 返回值为 false 表示 newValue 格式不合法，同时阻止默认的停止编辑行为(让用户继续编辑)
			 * 返回值为 end 表示 newValue 不合法，同时结束编辑(仅在 endEdit 为 true 时起作用)
			 */
			setEditorValidator(validator: (olodValue: any, newValue: any, data: ht.Data, column: ht.Column, editor: ht.ui.editor.Editor, editorView: ht.ui.View, endEdit: boolean) => boolean | string): void;

			/**
			 * 获取 icon 拉伸方式
			 * @return {String} 拉伸方式
			 */
			getIconStretch(): string;

			/**
			 * 设置 icon 拉伸方式
			 * @param {String|null} stretch 拉伸方式：uniform|centerUniform|center|fill|null
			 */
			setIconStretch(stretch: string | null): void;

			/**
			 * 获取 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getFocusRowBackground(): string | object;

			/**
			 * 获取 check 模式下，点击行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getFocusRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setFocusRowBackground(background: string | object): void;

			/**
			 * 设置 check 模式下，点击行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setFocusRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getRowBackground(): string | object;

			/**
			 * 获取行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setRowBackground(background: string | object): void;

			/**
			 * 设置行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;
		}

		/**
		 * 表格组件，用表格的方式呈现 DataModel 中的数据
		 * @param {ht.DataModel|Object} dataModel 绑定的数据模型或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TableView extends View {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 获取计算 preferredSize 时要限制的数据行数
			 * @return {Number} 限制行数
			 */
			getPreferredSizeRowCountLimit(): number;

			/**
			 * 是否允许拖拽平移
			 * @return {Boolean} 是否允许拖拽平移
			 */
			isPannable(): boolean;

			/**
			 * 是否启用拖拽
			 * @return {Boolean} 是否启用拖拽
			 */
			isDragEnabled(): boolean;

			/**
			 * 判断行是否可以拖动；默认返回 true(即所有的行都可以拖动)，可重写将某些行设为不可拖动
			 * @param {ht.Data} data 要拖动的行
			 * @param {ht.List} selection 当前选中的行
			 * @param {Event} e DOM 事件对象
			 * @return {Boolean} 行是否可以拖动
			 */
			isDraggable(data: ht.Data, selection: ht.List, e: object): boolean;

			/**
			 * 是否接受拖拽
			 * @return {Boolean} 是否接受拖拽
			 */
			isDropEnabled(): boolean;

			/**
			 * 接受拖拽数据；可重写此函数，根据拖拽事件加业务判断是否接受拖拽数据
			 * @param {Event} e 拖拽事件，格式为：{source: source, target: target, data: data, kind: 'dragEnter', nativeEvent: event}
			 */
			acceptDrop(event: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}): void;

			/**
			 * 处理拖拽数据
			 * <url>
			 * 如果数据来自自身，则调整节点顺序
			 * 如果数据来自其它 List，则将节点移动到本组件中（其它列表中删除）
			 * 如果来自其它类型的组件，需要重写此函数处理
			 * </ul>
			 * @param {Event} e 拖拽事件对象，格式为：{source: source, target: target, data: data, kind: 'dragCompleted', nativeEvent: event}
			 * @param {Object} datas 节点列表或拖拽数据
			 * @param {String} refType 拖拽目标相对在 refData 的位置(up、down、append)，一般无需关心此参数
			 * @param {ht.Data} refData 拖拽目标相对定位的节点，一般无需关心此参数
			 */
			handleDrop(dragEvent: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}, datas: ht.Data | Array<ht.Data>, refType: string, refData: ht.Data): void;

			/**
			 * 当用户点击鼠标时，会调用此函数将数据行选中；可重写此函数实现选中过滤功能，比如点击在某些区域不要选中
			 * @param {Event} e 鼠标事件对象
			 * @param {ht.Data} data 要选中的数据行
			 */
			handleSelect(e: MouseEvent | TouchEvent, data: ht.Data): void;

			/**
			 * 获取拖拽提示线颜色
			 * @return {color} 颜色值
			 */
			getDropLineColor(): string;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 锁定列的阴影是否可见，可重写实现自定义的阴影是否可见逻辑
			 * @param {Number} scrollBarIndent 滚动条缩进
			 * @param {Number} translateX 水平滚动值
			 * @example
			 * // 阴影始终可见
			 * tableView.isFixedShadowVisible = function(indent, translateX) {
			 *      if (!isNaN(indent)) return true;
			 * }
			 */
			isFixedShadowVisible(scrollBarIndent: number, translateX: number): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置计算 preferredSize 时要限制的数据行数；例如参数为 10，表示根据前 10 行数据的高度计算 preferredHeight
			 * @param {Number} limit 限制行数
			 */
			setPreferredSizeRowCountLimit(limit: number): void;

			/**
			 * 设置是否允许拖拽平移
			 * @param {Boolean} pannable 是否允许拖拽平移
			 */
			setPannable(pannable: boolean): void;

			/**
			 * 设置是否启用拖拽
			 * @param {Boolean} enabled 是否启用拖拽
			 */
			setDragEnabled(enabled: boolean): void;

			/**
			 * 设置是否接受拖拽
			 * @param {Boolean} enabled 是否接受拖拽
			 */
			setDropEnabled(enabled: boolean): void;

			/**
			 * 设置拖拽提示线颜色
			 * @param {color} color 颜色值
			 */
			setDropLineColor(color: string): void;

			/**
			 * 生成拖拽图片
			 * @param {ht.Data} data 开始拖拽的节点
			 * @param {ht.List} selection 开始拖拽时选中的节点列表
			 * @return {HTMLCanvasElement|HTMLImageElement|HTVector|String} 图片，可以是 Canvas 对象、Image 对象、矢量对象或注册的图片名称
			 */
			createDragImage(data: ht.Data, selection: ht.List): string | object;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取工具提示文本内容，默认取出鼠标下的数据元素 data 和 列 column，然后返回 column.getToolTip(data)
			 * @param {Event} e 事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(e: object): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示
			 */
			disableToolTip(): void;

			/**
			 * 增加底层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，底层绘制器绘制在组件最下面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * tableView.addBottomPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 增加顶层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，顶层绘制器绘制在组件最上面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * tableView.addTopPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 获取或设置数据模型，没有参数时相当于 {@link ht.ui.TableView#getDataModel getDataModel}，有参数时相当于 {@link ht.ui.TableView#setDataModel setDataModel}
			 * @param {ht.DataModel} [dataModel] 数据模型
			 * @return {ht.DataModel} dataModel
			 */
			dm(dataModel?: ht.DataModel): ht.DataModel;

			/**
			 * 绘制单元格，可重写自定义单元格渲染，如果返回值为 DOM 对象，则使用该 DOM 元素作为渲染器
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} selected 数据元素是否选中
			 * @param {ht.ui.Column} column 列
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} width 绘制的宽度
			 * @param {Number} height 绘制的高度
			 * @return {HTMLElement} DOM 渲染器
			 */
			drawCell(g: CanvasRenderingContext2D, data: ht.Data, selected: boolean, column: ht.ui.Column, x: number, y: number, width: number, height: number): void | ht.View | HTMLElement;

			/**
			 * 绘制 check 列单元格，可重载自定义
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} selected 数据元素是否选中
			 * @param {ht.ui.Column} column 列信息
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} width 绘制的宽度
			 * @param {Number} height 绘制的高度
			 * @param {Object} view 当前的表格组件
			 */
			drawCheckColumnCell(g: CanvasRenderingContext2D, data: ht.Data, selected: boolean, column: ht.ui.Column, x: number, y: number, width: number, height: number, view: ht.ui.TableView): void;

			/**
			 * 绘制行背景，默认仅在选中行时填充选中背景以及 hover 时填充 hover 背景，可重写自定义
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawRowBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 获取选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOnIcon(): string | object;

			/**
			 * 获取选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOnIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOffIcon(): string | object;

			/**
			 * 获取非选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOffIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @param {ht.Data} 数据行
			 * @param {ht.ui.Column} 数据列
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(data: ht.Data, column: ht.ui.Column): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @param {ht.Data} 数据行
			 * @param {ht.ui.Column} 数据列
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(data: ht.Data, column: ht.ui.Column): ht.ui.drawable.Drawable;

			/**
			 * 传入逻辑坐标点或者交互事件对象，返回坐标下的数据元素
			 * @param {Object|Event} pointOrEvent 逻辑坐标点或交互事件对象(如鼠标事件对象)
			 * @return {ht.Data} 坐标下的数据元素
			 */
			getDataAt(pointOrEvent: MouseEvent | TouchEvent | {
				x: number,
				y: number,
				[propName: string]: any
			}): ht.Data;

			/**
			 * 获取绑定的数据模型
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取交互事件所在的列
			 * @param {Event} e 鼠标或 Touch 事件
			 * @return {ht.ui.Column}
			 */
			getColumnAt(e: MouseEvent | TouchEvent): ht.ui.Column;

			/**
			 * 获取 check 列
			 * @return {ht.ui.Column} check 列
			 */
			getCheckColumn(): ht.ui.Column;

			/**
			 * 获取列线颜色
			 * @return {color} 颜色值
			 */
			getColumnLineColor(): string;

			/**
			 * 获取列模型，列模型用于存储 Column 列对象信息
			 * @return {ht.DataModel} 列模型
			 */
			getColumnModel(): ht.DataModel;

			/**
			 * 默认返回 sortFunc 函数，当 sortColumn 不为空时将返回其对应的排序函数
			 * @return {function} 排序函数
			 */
			getCurrentSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取当前可见区域的结束行索引
			 * @return {Number} 索引
			 */
			getEndRowIndex(): number;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数获取 focus 状态数据元素
			 * @return {ht.Data} 数据元素
			 */
			getFocusData(): ht.Data;

			/**
			 * 获取 hover 状态的数据元素
			 * @return {ht.Data} 数据元素
			 */
			getHoverData(): ht.Data;

			/**
			 * 返回数据元素的图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回数据元素的图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取数据元素显示的文本，默认返回 data.toLabel()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 文本内容
			 */
			getLabel(data: ht.Data): string;

			/**
			 * 获取数据元素的文本颜色
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getLabelColor(data: ht.Data): string;

			/**
			 * 获取 hover 状态下文本的颜色
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getHoverLabelColor(data: ht.Data): string;

			/**
			 * 获取选中文本的颜色
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getSelectLabelColor(data: ht.Data): string;

			/**
			 * 获取数据元素的文本颜色，默认实现根据选中状态返回 labelColor 或 hoverLabelColor 或 selectLabelColor，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getCurrentLabelColor(data: ht.Data): string;

			/**
			 * 获取数据元素的文本字体，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 文本字体
			 */
			getLabelFont(data: ht.Data): string;

			/**
			 * 获取锁定列的阴影颜色
			 * @return {color} 颜色值
			 */
			getFixedShadow(): string;

			/**
			 * 获取当前显示的数据元素集合，该集合已被排序和过滤
			 * @return {ht.List}
			 */
			getRowDatas(): ht.List;

			/**
			 * 获取行高
			 * @return {Number} 行高
			 */
			getRowHeight(): number;

			/**
			 * 获取行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @return {function} 行高函数
			 */
			getRowHeightFunc(): (data: ht.Data) => number;

			/**
			 * 获取数据元素的索引
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 索引值
			 */
			getRowIndex(data: ht.Data): number;

			/**
			 * 获取行线颜色
			 * @return {color} 颜色值
			 */
			getRowLineColor(): string;

			/**
			 * 返回当前可见行总数
			 * @return {Number} 行数
			 */
			getRowSize(): number;

			/**
			 * 获取选择过滤器函数
			 * @return {function} 选择过滤器函数
			 */
			getSelectableFunc(): (data: ht.Data) => boolean;

			/**
			 * 获取行选中背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectRowBackground(): string | object;

			/**
			 * 获取行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断在 check 模式下，是否点击中了 check 区域
			 * @param {Event} e 事件对象
			 * @return {Boolean} 是否点击中 check 区域
			 */
			checkHitTest(e: object): boolean;

			/**
			 * 选中指定数据元素的前一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectPrevious(view: ht.Data): void;

			/**
			 * 选中指定数据元素的后一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectNext(view: ht.Data): void;

			/**
			 * 获取选中模型
			 * @return {ht.SelectionModel}
			 */
			getSelectionModel(): ht.SelectionModel;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取当前排序列
			 * @return {ht.ui.Column} 排序列
			 */
			getSortColumn(): ht.ui.Column;

			/**
			 * 获取排序方式
			 * 
			 * none: 不允许排序
			 * bistate: 点击表头时正序和倒序两种方式之间切换
			 * tristate: 点击表头时正序、倒序、不排序三种方式之间切换
			 * </ul>
			 * @return {String} 排序方式
			 */
			getSortMode(): string;

			/**
			 * 获取当前可见区域的起始行索引
			 * @return {Number} 索引值
			 */
			getStartRowIndex(): number;

			/**
			 * 获取可见过滤器函数
			 * @return {function} 可见过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas
			 */
			invalidateModel(): void;

			/**
			 * 选中数据元素时，是否自动平移组件以确保该元素出现在可见区域内
			 * @return {Boolean}
			 */
			isAutoMakeVisible(): boolean;

			/**
			 * 是否是 check 模式
			 * @return {Boolean} 是否是 check 模式
			 */
			isCheckMode(): boolean;

			/**
			 * 判断列线是否可见
			 * @return {Boolean} 列线是否可见
			 */
			isColumnLineVisible(): boolean;

			/**
			 * 判断行线是否可见，默认为 true
			 * @return {Boolean} 行线是否可见
			 */
			isRowLineVisible(): boolean;

			/**
			 * 判断数据元素是否可被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否可被选中
			 */
			isSelectable(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isSelected(data: ht.Data): boolean;

			/**
			 * 判断单元格是否可编辑(通过参数 e 可得到数据元素和列，也就是单元格)
			 * @param {Event} e 交互事件
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可编辑
			 */
			isDataEditable(e: object, data?: ht.Data): boolean;

			/**
			 * 开始编辑数据，可以调用这个函数手动启动编辑
			 * @param {ht.Data} data 数据元素
			 * @param {Event|ht.ui.Column} 事件对象或 Column 实例
			 * @param {String|Class|ht.ui.editor.Editor} editor 编辑器类或类名或实例
			 */
			beginEdit(data: ht.Data, column: object | ht.ui.Column, editor: string | Function | ht.ui.editor.Editor): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑
			 * @param {Boolean} setValue 是否将 Editor 中的值同步到模型中，如果为 false，Editor 中的值被丢弃
			 */
			endEdit(setValue: boolean): void;

			/**
			 * 是否正在编辑数据
			 * @return {Boolean} 正在编辑数据
			 */
			isEditing(): boolean;

			/**
			 * 获取编辑器
			 * @return {ht.ui.editor.Editor} 编辑器实例
			 */
			getEditor(): ht.ui.editor.Editor;

			/**
			 * 是否启用批量编辑
			 * @return {Boolean} 是否批量编辑
			 */
			isBatchEditable(): boolean;

			/**
			 * 根据 id 判断数据元素是否被选中
			 * @param {String|Number} id 数据元素 id
			 * @return {Boolean} 是否被选中
			 */
			isSelectedById(id: string | number): boolean;

			/**
			 * 当前组件是否共享选中模型
			 * @return {Boolean}
			 */
			isSelectionModelShared(): boolean;

			/**
			 * 判断数据元素是否可见；如果参数为空，表示当前组件是否可见
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可见
			 */
			isVisible(data?: ht.Data): boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas，{@link ht.ui.TableView#invalidateModel invalidateModel} 的缩写
			 */
			ivm(): void;

			/**
			 * 平移组件以确保数据元素在可见区域内
			 * @param {ht.Data} data 数据元素
			 */
			makeVisible(data: ht.Data): void;

			/**
			 * 平移组件以确保数据列在可见区域内
			 * @param {ht.ui.Column} column 列对象
			 */
			makeColumnVisible(column: ht.ui.Column): void;

			/**
			 * 数据元素被点击时回调，可重写做后续处理
			 * @param {ht.Data} data 被点击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataClicked(data: ht.Data, e: object): void;

			/**
			 * 数据元素被双击时回调，可重写做后续处理
			 * @param {ht.Data} data 双击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataDoubleClicked(data: ht.Data, e: object): void;

			/**
			 * 删除底层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: any): void;

			/**
			 * 删除所有选中的数据元素
			 */
			removeSelection(): void;

			/**
			 * 删除顶层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 平移(滚动)组件至指定的行
			 * @param {Number} index 行索引
			 */
			scrollToIndex(index: number): void;

			/**
			 * 选中所有数据元素
			 */
			selectAll(): void;

			/**
			 * 设置当选中数据元素，是否自动平移(滚动)组件以确保该数据元素出现在可见区域内
			 * @param {Boolean} v 是否自动显示选中的数据元素
			 */
			setAutoMakeVisible(v: boolean): void;

			/**
			 * 设置 check 模式，在 check 模式下，自动增加复选框列
			 * @param {Boolean} checkMode 是否是 check 模式
			 */
			setCheckMode(checkMode: boolean): void;

			/**
			 * 设置绑定的数据模型
			 * @param {ht.DataModel} dataModel 数据模型
			 */
			setDataModel(dataModel: ht.DataModel): void;

			/**
			 * 在 checkMode 下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数设置 focus 状态数据元素
			 * @param {ht.Data} data 数据元素
			 */
			setFocusData(data: ht.Data): void;

			/**
			 * 根据 id 设置 focus 的数据元素
			 * @param {String|Number} id 数据元素的id
			 */
			setFocusDataById(id: string | number): void;

			/**
			 * 设置数据元素的文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): string;

			/**
			 * 设置锁定列的阴影颜色
			 * @param {color} color 颜色值
			 */
			setFixedShadow(color: string): void;

			/**
			 * 设置 hover 状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置选中状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setSelectLabelColor(color: string): void;

			/**
			 * 设置数据元素的文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置行高
			 * @param {Number} height 高度值
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置行线颜色
			 * @param {color} color 颜色值
			 */
			setRowLineColor(color: string): void;

			/**
			 * 设置行线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRowLineVisible(visible: boolean): void;

			/**
			 * 设置选择过滤器函数
			 * @param {function} func 过滤器函数
			 */
			setSelectableFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 设置行选中背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setSelectRowBackground(background: string | object): void;

			/**
			 * 设置行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置组件是否共享选中模型
			 * @param {Boolean} v 是否共享选中模型
			 */
			setSelectionModelShared(v: boolean): void;

			/**
			 * 设置排序函数
			 * @param {function} func 排序函数
			 */
			setSortFunc(func: (a: ht.Data, b: ht.Data) => boolean): void;

			/**
			 * 设置可见过滤器
			 * @param {function} func 过滤器函数
			 */
			setVisibleFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 获取选中模型，{@link ht.ui.ListView#getSelectionModel getSelectionModel}的缩写
			 * @return {ht.SelectionModel}
			 */
			sm(): ht.SelectionModel;

			/**
			 * 设置选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOnIcon(icon: string | object): void;

			/**
			 * 设置选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOnIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOffIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOffIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @param {function} func 行高函数
			 * @example
			 * list.setRowHeightFunc(function(data) {
			 * 		if (data.getId() === 1) return 50;
			 * 		else return 24;
			 * });
			 */
			setRowHeightFunc(func: (data: ht.Data) => number): void;

			/**
			 * 设置数据元素的图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置数据元素的图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置排序列
			 * @param {ht.ui.Column} column 排序列
			 */
			setSortColumn(column: ht.ui.Column): void;

			/**
			 * 设置排序方式
			 * @param {String} mode
			 * 
			 * none: 不允许排序
			 * bistate: 点击表头时正序和倒序两种方式之间切换
			 * tristate: 点击表头时正序、倒序、不排序三种方式之间切换
			 * </ul>
			 */
			setSortMode(mode: string): void;

			/**
			 * 设置列线颜色
			 * @param {color} color 颜色值
			 */
			setColumnLineColor(color: string): void;

			/**
			 * 设置列线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setColumnLineVisible(visible: boolean): void;

			/**
			 * 设置列模型，列模型用于存储 Column 列对象信息
			 * @param {ht.DataModel} model 列模型
			 */
			setColumnModel(model: ht.DataModel): void;

			/**
			 * 以 json 的方式配置表格中的列
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tableView.setColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			setColumns(columns: Array<object>): void;

			/**
			 * 以 json 的方式配置表格中的列(新增)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tableView.addColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * },
			 * {
			 *  className: 'ht.ui.EnumColumn',
			 *  datas: [
			 *      { id: 0, label: 'Female' },
			 *      { id: 1, label: 'Male' }
			 *  ]
			 * }
			 * ]);
			 */
			addColumns(columns: Array<object>): void;

			/**
			 * 设置是否启用批量编辑
			 * @param {Boolean} batchEditable 是否启用批量编辑
			 */
			setBatchEditable(batchEditable: boolean): void;

			/**
			 * 获取编辑组件的属性，默认返回 column.s('editorViewProperties')
			 * @param {ht.Data} 数据元素
			 * @param {ht.ui.Column} 列
			 */
			getEditorViewProperties(data: ht.Data, column: ht.ui.Column): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}]
			 */
			setDatas(datas: Array<object>): void;

			/**
			 * 获取编辑器验证函数
			 * @return {Function} 数据验证函数
			 */
			getEditorValidator(): Function;

			/**
			 * 设置编辑器验证函数
			 * @param {Function} validator 数据验证函数，格式为：function(olodValue, newValue, data, [column], editor, editorView, endEdit) {}
			 * 其中最后一个参数 endEdit 表示是否要结束编辑，为 false 表示用户不打算结束编辑(比如假设 StringEditor 中文本框的 instant 为 true，每输入一个字符都会用 validator 验证且 endEdit 参数为 fale)
			 * 返回值为 true 表示 newValue 格式合法
			 * 返回值为 false 表示 newValue 格式不合法，同时阻止默认的停止编辑行为(让用户继续编辑)
			 * 返回值为 end 表示 newValue 不合法，同时结束编辑(仅在 endEdit 为 true 时起作用)
			 */
			setEditorValidator(validator: (olodValue: any, newValue: any, data: ht.Data, column: ht.Column, editor: ht.ui.editor.Editor, editorView: ht.ui.View, endEdit: boolean) => boolean | string): void;

			/**
			 * 获取 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getFocusRowBackground(): string | object;

			/**
			 * 获取 check 模式下，点击行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getFocusRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setFocusRowBackground(background: string | object): void;

			/**
			 * 设置 check 模式下，点击行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setFocusRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getRowBackground(): string | object;

			/**
			 * 获取行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setRowBackground(background: string | object): void;

			/**
			 * 设置行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;
		}

		/**
		 * 表头组件，常与 TableView 和 TreeTableView 结合呈现 Column 信息，并提供 Column 的排序、拖拽等交互操作功能
		 * 样式属性(不含从父类继承)：checkIcon, checkIconDrawable, uncheckIcon, uncheckIconDrawable, indeterminateIcon, indeterminateIconDrawable, sortDescIcon, sortDescIconDrawable, sortAscIcon, sortAscIconDrawable,
		 *       labelColor, labelFont, iconWidth, iconHeight, columnPaddingLeft, columnPaddingRight,
		 *       moveBackground, moveBackgroundDrawable, insertLine, insertLineDrawable, columnLineVisible, columnLineColor, resizable, movable
		 * @param {ht.ui.TableView|ht.ui.TreeTableView|Object} tableView 表格组件或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TableHeader extends View {
			constructor(tableView?: ht.ui.TableView | ht.ui.TreeTableView | object);

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取半选中状态图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIndeterminateIcon(): string | object;

			/**
			 * 获取半选中状态图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIndeterminateIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取降序图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSortDescIcon(): string | object;

			/**
			 * 获取降序图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSortDescIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取升序图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSortAscIcon(): string | object;

			/**
			 * 获取升序图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSortAscIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 绘制列头，可重写自定义
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.ui.Column} column 列信息
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawColumn(g: CanvasRenderingContext2D, column: ht.ui.Column, x: number, y: number, width: number, height: number): void;

			/**
			 * 获取列线颜色
			 * @return {color} 颜色值
			 */
			getColumnLineColor(): string;

			/**
			 * 获取列线是否可见，默认为 true
			 * @return {Boolean} 列线是否可见
			 */
			isColumnLineVisible(): boolean;

			/**
			 * 获取移动列时可插入位置的提示线，可以是颜色或者图片等
			 * @return {Object} 提示线
			 */
			getInsertLine(): string | object;

			/**
			 * 获取移动列时可插入位置的提示线的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 提示线
			 */
			getInsertLineDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取列头文本内容，默认返回 column.toLabel()，可重写自定义
			 * @param {ht.ui.Column} column 列
			 * @return {String} 文本内容
			 */
			getLabel(column: ht.ui.Column): string;

			/**
			 * 获取列头文本水平对齐方式，默认返回 column.getAlign()，可重写自定义
			 * @param {ht.ui.Column} column 列
			 * @return {String}
			 */
			getLabelAlign(column: ht.ui.Column): string;

			/**
			 * 获取列头文本颜色
			 * @param {ht.ui.Column} column 列
			 * @return {color} 颜色值
			 */
			getLabelColor(column: ht.ui.Column): string;

			/**
			 * 获取列头文本字体
			 * @param {ht.ui.Column} column 列
			 * @return {String} 字体
			 */
			getLabelFont(column: ht.ui.Column): string;

			/**
			 * 获取移动列时的列头背景，可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getMoveBackground(): string | object;

			/**
			 * 获取移动列时的列头背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getMoveBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取绑定的表格组件
			 * @return {ht.ui.TableView|ht.ui.TreeTableView}
			 */
			getTableView(): ht.ui.TableView | ht.ui.TreeTableView;

			/**
			 * 判断是否允许拖拽改变列顺序，默认为 true
			 * @return {Boolean} 是否允许移动列头
			 */
			isMovable(): boolean;

			/**
			 * 判断是否允许拖拽改变列宽，默认为 true
			 * @return {Boolean} 是否允许拖拽改变列宽
			 */
			isResizable(): boolean;

			/**
			 * 获取 check 列头选中模式
			 * @return {String} 选中模式，值可能为：all|none|indeterminate
			 */
			getCheckMode(): string;

			/**
			 * 返回图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 判断在 check 模式下，是否点击中了 check 区域
			 * @param {Event} e 事件对象
			 * @return {Boolean} 是否点击中 check 区域
			 */
			checkIconHitTest(e: object): boolean;

			/**
			 * 判断是否点击中了 resize 区域(两个 Column 中间的竖线)
			 * @param {Event} e 事件对象
			 * @return {Boolean} 是否点击中 resize 区域
			 */
			resizeHitTest(e: object): boolean;

			/**
			 * 绘制插入提示线
			 * @param {ht.ui.drawable.Drawable} drawable 提示线 Drawable
			 * @param {Number} x 起点 x 坐标
			 * @param {Number} y 起点 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawInsertLine(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制排序图标
			 * @param {ht.ui.drawable.Drawable} drawable 图标 Drawable
			 * @param {Number} x 起点 x 坐标
			 * @param {Number} y 起点 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.ui.Column} column 当前绘制的列
			 */
			drawSortIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, column: ht.ui.Column): void;

			/**
			 * 设置绑定的表格组件
			 * @param {ht.ui.TableView|ht.ui.TreeTableView} tableView 表格组件
			 */
			setTableView(tableView: ht.ui.TableView | ht.ui.TreeTableView): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置半选中状态图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setIndeterminateIcon(icon: string | object): void;

			/**
			 * 设置半选中状态图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIndeterminateIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置降序图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSortDescIcon(icon: string | object): void;

			/**
			 * 设置降序图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSortDescIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置升序图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSortAscIcon(icon: string | object): void;

			/**
			 * 设置升序图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSortAscIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置列线颜色
			 * @param {color} color 颜色值
			 */
			setColumnLineColor(color: string): void;

			/**
			 * 设置列线是否可见
			 * @param {Boolean} visible 列线是否可见
			 */
			setColumnLineVisible(visible: boolean): void;

			/**
			 * 设置移动列时可插入位置的提示线，可以是颜色或者图片等
			 * @param {Object} insertLine 提示线
			 */
			setInsertLine(insertLine: string | object): void;

			/**
			 * 设置移动列时可插入位置的提示线的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 提示线
			 */
			setInsertLineDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置列头文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置列头文本字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置是否允许拖拽改变列顺序
			 * @param {Boolean} movable 是否允许拖拽改变列顺序
			 */
			setMovable(movable: boolean): void;

			/**
			 * 设置移动列时的列头背景，可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setMoveBackground(background: string | object): void;

			/**
			 * 设置移动列时的列头背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setMoveBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置是否允许拖拽改变列宽
			 * @param {Boolean} reszable 是否允许拖拽改变列宽
			 */
			setResizable(resizable: boolean): void;

			/**
			 * 设置 check 列头选中模式
			 * @param {String} checkMode 选中模式，值为：all|none|indeterminate
			 */
			setCheckMode(checkMode: string): void;

			/**
			 * 设置数据元素的图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置数据元素的图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 获取每列左侧内边距，默认为空(从 ht.ui.Column#getPaddingLeft 取值)
			 * @return {Number}
			 */
			getColumnPaddingLeft(): number;

			/**
			 * 设置每列左侧内边距
			 * @param {Number} columnPaddingLeft
			 */
			setColumnPaddingLeft(columnPaddingLeft: number): void;

			/**
			 * 获取每列右侧内边距，默认为空(从 ht.ui.Column#getPaddingRight 取值)
			 * @return {Number}
			 */
			getColumnPaddingRight(): number;

			/**
			 * 设置每列右侧内边距
			 * @param {Number} columnPaddingRight
			 */
			setColumnPaddingRight(columnPaddingRight: number): void;
		}

		/**
		 * 表尾组件，常与 TableView 和 TreeTableView 结合呈现 Column 的统计信息
		 * 样式属性(不含从父类继承)：labelColor, labelFont, columnLineVisible, columnLineColor, columnPaddingLeft, columnPaddingRight
		 * @param {ht.ui.TableView|ht.ui.TreeTableView|Object} tableView 表格组件或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TableFooter extends View {
			constructor(tableView?: ht.ui.TableView | ht.ui.TreeTableView | object);

			/**
			 * 绘制列头，可重写自定义
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.ui.Column} column 列信息
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawColumn(g: CanvasRenderingContext2D, column: ht.ui.Column, x: number, y: number, width: number, height: number): void;

			/**
			 * 获取统计值，可重写此函数，根据 column.getSummary() 返回自定义的统计数据
			 * @param {ht.ui.Column} column 列对象
			 * @param {ht.List} datas 行数据
			 * @return {Object} 统计数据
			 */
			getSummary(column: ht.ui.Column, datas: ht.Data): any;

			/**
			 * 获取列线颜色
			 * @return {color} 颜色值
			 */
			getColumnLineColor(): string;

			/**
			 * 获取列线是否可见，默认为 true
			 * @return {Boolean} 列线是否可见
			 */
			isColumnLineVisible(): boolean;

			/**
			 * 获取列头文本颜色
			 * @param {ht.ui.Column} column 列
			 * @return {color} 颜色值
			 */
			getLabelColor(column: ht.ui.Column): string;

			/**
			 * 获取列头文本字体
			 * @param {ht.ui.Column} column 列
			 * @return {String} 字体
			 */
			getLabelFont(column: ht.ui.Column): string;

			/**
			 * 获取绑定的表格组件
			 * @return {ht.ui.TableView|ht.ui.TreeTableView}
			 */
			getTableView(): ht.ui.TableView | ht.ui.TreeTableView;

			/**
			 * 设置绑定的表格组件
			 * @param {ht.ui.TableView|ht.ui.TreeTableView} tableView 表格组件
			 */
			setTableView(tableView: ht.ui.TableView | ht.ui.TreeTableView): void;

			/**
			 * 设置列线颜色
			 * @param {color} color 颜色值
			 */
			setColumnLineColor(color: string): void;

			/**
			 * 设置列线是否可见
			 * @param {Boolean} visible 列线是否可见
			 */
			setColumnLineVisible(visible: boolean): void;

			/**
			 * 设置列头文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置列头文本字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 获取每列左侧内边距，默认为空(从 ht.ui.Column#getPaddingLeft 取值)
			 * @return {Number}
			 */
			getColumnPaddingLeft(): number;

			/**
			 * 设置每列左侧内边距
			 * @param {Number} columnPaddingLeft
			 */
			setColumnPaddingLeft(columnPaddingLeft: number): void;

			/**
			 * 获取每列右侧内边距，默认为空(从 ht.ui.Column#getPaddingRight 取值)
			 * @return {Number}
			 */
			getColumnPaddingRight(): number;

			/**
			 * 设置每列右侧内边距
			 * @param {Number} columnPaddingRight
			 */
			setColumnPaddingRight(columnPaddingRight: number): void;
		}

		/**
		 * 表格面板，这个一个专用容器组件，内部自动创建 TableHeader, TableView, TableFooter 三个子组件并自动布局(TableFooter 默认隐藏)，
		 * 可以通过 getTableHeader(), getTableView(), getTableTooter() 获取出来进行修改
		 * @param {ht.DataModel | ht.ui.TableView | Object} tableView 数据容器或表格组件或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 */
		export class TablePane extends ViewGroup {
			constructor(tableView?: ht.DataModel | ht.ui.TableView | object);

			/**
			 * 以 json 的方式配置表格中的列(新增)，内部调用 getTableView().addColumns(columns)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tablePane.addColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			addColumns(columns: Array<object>): void;

			/**
			 * 获取列模型，列模型用于存储 Column 列对象信息；内部调用 getTableView().getColumnModel()
			 * @return {ht.DataModel} 列模型
			 */
			getColumnModel(): ht.DataModel;

			/**
			 * 获取绑定的数据模型；内部调用 getTableView().getDataModel()
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取表头组件
			 * @return {ht.ui.TableHeader} 表头组件
			 */
			getTableHeader(): ht.ui.TableHeader;

			/**
			 * 获取表尾组件
			 * @return {ht.ui.TableFooter} 表头组件
			 */
			getTableFooter(): ht.ui.TableFooter;

			/**
			 * 获取表格组件
			 * @return {ht.ui.TableView} 表格组件
			 */
			getTableView(): ht.ui.TableView;

			/**
			 * 以 json 的方式配置表格中的列；内部调用 getTableView().setColumns(columns)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tablePane.setColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			setColumns(columns: Array<object>): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}]
			 */
			setDatas(datas: Array<object>): void;
		}

		/**
		 * 树表格面板，这个一个特殊的容器组件，内部自动创建 TableHeader, TreeTableView, TableFooter 三个子组件并自动布局(TableFooter 默认隐藏)，
		 * 可以通过 getTableHeader(), getTableView(), getTableFooter() 获取出来进行修改
		 * @param {ht.DataModel | ht.ui.TreeTableView | Object} treeTableView 数据容器或树表组件或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 */
		export class TreeTablePane extends ViewGroup {
			constructor(tableView?: ht.DataModel | ht.ui.TableView | object);

			/**
			 * 以 json 的方式配置表格中的列(新增)，内部调用 getTableView().addColumns(columns)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * treeTablePane.addColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			addColumns(columns: Array<object>): void;

			/**
			 * 获取列模型，列模型用于存储 Column 列对象信息；内部调用 getTableView().getColumnModel()
			 * @return {ht.DataModel} 列模型
			 */
			getColumnModel(): ht.DataModel;

			/**
			 * 获取绑定的数据模型；内部调用 getTableView().getDataModel()
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取表头组件
			 * @return {ht.ui.TableHeader} 表头组件
			 */
			getTableHeader(): ht.ui.TableHeader;

			/**
			 * 获取表尾组件
			 * @return {ht.ui.TableFooter} 表头组件
			 */
			getTableFooter(): ht.ui.TableFooter;

			/**
			 * 获取表格组件
			 * @return {ht.ui.TableView} 表格组件
			 */
			getTableView(): ht.ui.TableView;

			/**
			 * 以 json 的方式配置表格中的列；内部调用 getTableView().setColumns(columns)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * treeTablePane.setColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			setColumns(columns: Array<object>): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}] 或者 { name: 'Root', children: [ {name: 'Child1'} ]}
			 */
			setDatas(datas: Array<object>): void;
		}

		/**
		 * 树组件，以层次树的方式呈现 DataModel 中数据元素及父子关系
		 * @param {ht.DataModel|Object} dataModel 绑定的数据模型或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TreeView extends View {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 是否允许拖拽平移
			 * @return {Boolean} 是否允许拖拽平移
			 */
			isPannable(): boolean;

			/**
			 * 是否启用拖拽
			 * @return {Boolean} 是否启用拖拽
			 */
			isDragEnabled(): boolean;

			/**
			 * 判断节点是否可以拖动；默认返回 true(即所有的节点都可以拖动)，可重写将某些节点设为不可拖动
			 * @param {ht.Data} data 要拖动的节点
			 * @param {ht.List} selection 当前选中的节点
			 * @param {Event} e DOM 事件对象
			 * @return {Boolean} 节点是否可以拖动
			 */
			isDraggable(data: ht.Data, selection: ht.List, e: object): boolean;

			/**
			 * 是否接受拖拽
			 * @return {Boolean} 是否接受拖拽
			 */
			isDropEnabled(): boolean;

			/**
			 * 接受拖拽数据；可重写此函数，根据拖拽事件加业务判断是否接受拖拽数据
			 * @param {Event} e 拖拽事件，格式为：{source: source, target: target, data: data, kind: 'dragEnter', nativeEvent: event}
			 */
			acceptDrop(event: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}): void;

			/**
			 * 处理拖拽数据
			 * <url>
			 * 如果数据来自自身，则调整节点顺序
			 * 如果数据来自其它 List，则将节点移动到本组件中（其它列表中删除）
			 * 如果来自其它类型的组件，需要重写此函数处理
			 * </ul>
			 * @param {Event} e 拖拽事件对象，格式为：{source: source, target: target, data: data, kind: 'dragCompleted', nativeEvent: event}
			 * @param {Object} datas 节点列表或拖拽数据
			 * @param {String} refType 拖拽目标相对在 refData 的位置(up、down、parent、append)，一般无需关心此参数
			 * @param {ht.Data} refData 拖拽目标相对定位的节点，一般无需关心此参数
			 */
			handleDrop(dragEvent: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}, datas: ht.Data | Array<ht.Data>, refType: string, refData: ht.Data): void;

			/**
			 * 当用户点击鼠标时，会调用此函数将数据行选中；可重写此函数实现选中过滤功能，比如点击在某些区域不要选中
			 * @param {Event} e 鼠标事件对象
			 * @param {ht.Data} data 要选中的数据行
			 */
			handleSelect(e: MouseEvent | TouchEvent, data: ht.Data): void;

			/**
			 * 获取拖拽提示线颜色
			 * @return {color} 颜色值
			 */
			getDropLineColor(): string;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置是否允许拖拽平移
			 * @param {Boolean} pannable 是否允许拖拽平移
			 */
			setPannable(pannable: boolean): void;

			/**
			 * 设置是否启用拖拽
			 * @param {Boolean} enabled 是否启用拖拽
			 */
			setDragEnabled(enabled: boolean): void;

			/**
			 * 设置是否接受拖拽
			 * @param {Boolean} enabled 是否接受拖拽
			 */
			setDropEnabled(enabled: boolean): void;

			/**
			 * 设置拖拽提示线颜色
			 * @param {color} color 颜色值
			 */
			setDropLineColor(color: string): void;

			/**
			 * 生成拖拽图片
			 * @param {ht.Data} data 开始拖拽的节点
			 * @param {ht.List} selection 开始拖拽时选中的节点列表
			 * @return {HTMLCanvasElement|HTMLImageElement|HTVector|String} 图片，可以是 Canvas 对象、Image 对象、矢量对象或注册的图片名称
			 */
			createDragImage(data: ht.Data, selection: ht.List): string | object;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取工具提示文本内容，默认取出鼠标下的数据元素 data，然后返回 data.getToolTip()
			 * @param {Event} e 事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(e: object): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;

			/**
			 * 增加底层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，底层绘制器绘制在组件最下面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * tableView.addBottomPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 增加顶层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，顶层绘制器绘制在组件最上面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * tableView.addTopPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 获取或设置数据模型，没有参数时相当于 {@link ht.ui.TreeView#getDataModel getDataModel}，有参数时相当于 {@link ht.ui.TreeView#setDataModel setDataModel}
			 * @param {ht.DataModel} [dataModel] 数据模型
			 * @return {ht.DataModel} dataModel
			 */
			dm(dataModel?: ht.DataModel): ht.DataModel;

			/**
			 * 绘制数据元素的图标
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制展开合并图标
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawToggleIcon(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 绘制行分割线
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {color} color 颜色值
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawRowLine(g: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 绘制数据元素的文本；注意：label 没有 width 参数限制
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} height 绘制范围的高度
			 */
			drawLabel(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, height: number): void;

			/**
			 * 绘制行内容
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} selected 数据元素是否选中
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawRow(g: CanvasRenderingContext2D, data: ht.Data, selected: boolean, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制行背景，默认仅在选中行时填充选中背景以及 hover 时填充 hover 背景，可重写自定义
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawRowBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 获取数据元素图标的染色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('body.color')
			 */
			getBodyColor(data: ht.Data): string;

			/**
			 * 获取数据元素图标的边框色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('border.color')
			 */
			getBorderColor(data: ht.Data): string;

			/**
			 * 获取选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOnIcon(): string | object;

			/**
			 * 获取选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOnIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOffIcon(): string | object;

			/**
			 * 获取非选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOffIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取半选中状态的图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIndeterminateIcon(): string | object;

			/**
			 * 获取半选中状态的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIndeterminateIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getExpandIcon(): string | object;

			/**
			 * 获取展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverExpandIcon(): string | object;

			/**
			 * 获取 hover 状态的展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 select 状态的展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectExpandIcon(): string | object;

			/**
			 * 获取 select 状态的展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCollapseIcon(): string | object;

			/**
			 * 获取合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverCollapseIcon(): string | object;

			/**
			 * 获取 hover 状态的合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 select 状态的合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectCollapseIcon(): string | object;

			/**
			 * 获取 select 状态的合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 根据参数 data 的状态，返回相应的 toggle 图标(expandIconDrawable 或 collapseIconDrawable)
			 * @param {ht.Data} data 节点对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getToggleIconDrawable(data: ht.Data): ht.ui.drawable.Drawable;

			/**
			 * 根据参数 data 和选中状态，返回相应的行背景(hoverRowBackgroundDrawable 或 selectRowBackgroundDrawable)
			 * @param {ht.Data} data 节点对象
			 * @param {Boolean} selected 节点是否选中
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getCurrentRowBackgroundDrawable(data: ht.Data, selected: boolean): ht.ui.drawable.Drawable;

			/**
			 * 传入逻辑坐标点或者交互事件对象，返回坐标下的数据元素
			 * @param {Object|Event} pointOrEvent 逻辑坐标点或交互事件对象(如鼠标事件对象)
			 * @return {ht.Data} 坐标下的数据元素
			 */
			getDataAt(pointOrEvent: MouseEvent | TouchEvent | {
				x: number,
				y: number,
				[propName: string]: any
			}): ht.Data;

			/**
			 * 返回不同层次之间的缩进值
			 * @return {Number} 缩进值
			 */
			getIndent(): number;

			/**
			 * 获取行缩进值；注意和 getIndent 的区别：rowIndent 控制所有行的缩进，而 indent 一般用于控制子行相对于父行的缩进
			 * @return {Number} 缩进值
			 */
			getRowIndent(): number;

			/**
			 * 获取计算 preferredSize 时要限制的数据行数
			 * @return {Number} 限制行数
			 */
			getPreferredSizeRowCountLimit(): number;

			/**
			 * 获取编辑器，可重写根据不同的数据元素返回不同的编辑器
			 * @param {ht.Data} [data] 数据元素
			 * @return {String|function} 编辑器类或类名
			 */
			getEditorClass(data?: ht.Data): string | Function;

			/**
			 * 获取绑定的数据模型
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取当前可见区域的结束行索引
			 * @return {Number} 索引
			 */
			getEndRowIndex(): number;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数获取 focus 状态数据元素
			 * @return {ht.Data} 数据元素
			 */
			getFocusData(): ht.Data;

			/**
			 * 获取 hover 状态的数据元素
			 * @return {ht.Data} 数据元素
			 */
			getHoverData(): ht.Data;

			/**
			 * 获取数据元素对应的图标，默认返回 data.getIcon()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 图标
			 */
			getIcon(data: ht.Data): string;

			/**
			 * 返回图标之间的距离
			 * @return {Number} 距离值
			 */
			getIconGap(): number;

			/**
			 * 返回数据元素的图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回数据元素的图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取数据元素显示的文本，默认返回 data.toLabel()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 文本内容
			 */
			getLabel(data: ht.Data): string;

			/**
			 * 获取数据元素的文本颜色
			 * @return {color} 颜色值
			 */
			getLabelColor(): string;

			/**
			 * 获取 hover 状态下文本的颜色
			 * @return {color} 颜色值
			 */
			getHoverLabelColor(): string;

			/**
			 * 获取选中文本的颜色
			 * @return {color} 颜色值
			 */
			getSelectLabelColor(): string;

			/**
			 * 获取数据元素的文本颜色，默认实现根据选中状态返回 labelColor 或 hoverLabelColor 或 selectLabelColor，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getCurrentLabelColor(data: ht.Data): string;

			/**
			 * 获取数据元素的文本字体，可重写自定义
			 * @return {String} 文本字体
			 */
			getLabelFont(): string;

			/**
			 * 获取当前显示的数据元素集合，该集合已被排序和过滤
			 * @return {ht.List}
			 */
			getRowDatas(): ht.List;

			/**
			 * 获取所有可显示的数据元素集合，该集合已被排序和过滤(与 rowDatas 相比，此属性包含被折叠暂时不显示的数据元素)
			 * @return {ht.List}
			 */
			getAllRowDatas(): ht.List;

			/**
			 * 获取行高
			 * @return {Number} 行高
			 */
			getRowHeight(): number;

			/**
			 * 获取行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @return {function} 行高函数
			 */
			getRowHeightFunc(): (data: ht.Data) => number;

			/**
			 * 获取数据元素的索引
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 索引值
			 */
			getRowIndex(data: ht.Data): number;

			/**
			 * 判断行线是否可见，默认为 true
			 * @return {Boolean} 行线是否可见
			 */
			isRowLineVisible(): boolean;

			/**
			 * 获取行线颜色
			 * @return {color} 颜色值
			 */
			getRowLineColor(): string;

			/**
			 * 返回总行数
			 * @return {Number} 行数
			 */
			getRowSize(): number;

			/**
			 * 获取选择过滤器函数
			 * @return {function} 选择过滤器函数
			 */
			getSelectableFunc(): (data: ht.Data) => boolean;

			/**
			 * 获取行选中背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectRowBackground(): string | object;

			/**
			 * 获取行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断在 check 模式下，是否点击中了 check 区域
			 * @param {Event} e 事件对象
			 * @param {Event} [data] 数据元素
			 * @return {Boolean} 是否点击中 check 区域
			 */
			checkHitTest(e: object, data?: ht.Data): boolean;

			/**
			 * 判断是否点击中了展开合并图标
			 * @param {Event} e 事件对象
			 * @param {Event} [data] 数据元素
			 * @return {Boolean} 是否点击中展开合并图标
			 */
			toggleHitTest(e: object, data?: ht.Data): boolean;

			/**
			 * 选中指定数据元素的前一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectPrevious(view: ht.Data): void;

			/**
			 * 选中指定数据元素的后一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectNext(view: ht.Data): void;

			/**
			 * 获取选中模型
			 * @return {ht.SelectionModel}
			 */
			getSelectionModel(): ht.SelectionModel;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取当前可见区域的起始行索引
			 * @return {Number} 索引值
			 */
			getStartRowIndex(): number;

			/**
			 * 获取可见过滤器函数
			 * @return {function} 可见过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas
			 */
			invalidateModel(): void;

			/**
			 * 选中数据元素时，是否自动平移组件以确保该元素出现在可见区域内
			 * @return {Boolean}
			 */
			isAutoMakeVisible(): boolean;

			/**
			 * 获取 check 模式
			 * null：默认值，不启用 check 选择模式
			 * default：check 模式的默认选择方式，即单击选中或取消选中，只影响当前点击中的数据元素
			 * children：该 check 模式将同时影响点击中的数据元素及其孩子元素
			 * descendant：该 check 模式将同时影响点击中的数据元素及其所有子孙元素
			 * all：该 check 模式将同时影响点击中的数据元素及其所有父辈和子孙元素
			 * @return {String|null} check 模式
			 */
			getCheckMode(): string | null;

			/**
			 * 判断数据元素是否可被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否可被选中
			 */
			isSelectable(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isSelected(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否处于半选中状态
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isIndeterminateSelected(data: ht.Data): boolean;

			/**
			 * 根据 id 判断数据元素是否被选中
			 * @param {String|Number} id 数据元素 id
			 * @return {Boolean} 是否被选中
			 */
			isSelectedById(id: string | number): boolean;

			/**
			 * 判断数据元素是否可编辑，可重写自定义
			 * @param {Event} e 交互事件
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可编辑
			 */
			isDataEditable(e: object, data?: ht.Data): boolean;

			/**
			 * 开始编辑数据，可以调用这个函数手动启动编辑
			 * @param {ht.Data} data 数据元素
			 * @param {Event|ht.ui.Column} 事件对象或 Column 实例
			 * @param {String|Class|ht.ui.editor.Editor} editor 编辑器类或类名或实例
			 */
			beginEdit(data: ht.Data, column: object | ht.ui.Column, editor: string | Function | ht.ui.editor.Editor): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑
			 * @param {Boolean} setValue 是否将 Editor 中的值同步到模型中，如果为 false，Editor 中的值被丢弃
			 */
			endEdit(setValue: boolean): void;

			/**
			 * 结束编辑后调用此函数将编辑器的值赋到节点属性中，默认修改节点的 name 属性，可重写此函数设置到自定义的属性上
			 * @param {Object} value 值
			 * @param {ht.Data} data 正在编辑的节点
			 */
			setDataValue(value: any, data: ht.Data): void;

			/**
			 * 是否正在编辑数据
			 * @return {Boolean} 正在编辑数据
			 */
			isEditing(): boolean;

			/**
			 * 获取编辑器
			 * @return {ht.ui.editor.Editor} 编辑器实例
			 */
			getEditor(): ht.ui.editor.Editor;

			/**
			 * 当前组件是否共享选中模型
			 * @return {Boolean}
			 */
			isSelectionModelShared(): boolean;

			/**
			 * 判断数据元素是否可编辑
			 * @return {Boolean} 是否可编辑
			 */
			isEditable(): boolean;

			/**
			 * 判断数据元素是否可见；如果参数为空，表示当前组件是否可见
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可见
			 */
			isVisible(data?: ht.Data): boolean;

			/**
			 * 获取数据元素的缩减层次，一般结合 indent 参数用于绘制
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 层次
			 */
			getLevel(data: ht.Data): number;

			/**
			 * 获取延迟加载器
			 * @return {Object}
			 */
			getLoader(): {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			};

			/**
			 * 获取根节点，默认为空，从DataModel#getRoots() 的对象开始展示
			 * @return {ht.Data} 根节点
			 */
			getRootData(): ht.Data;

			/**
			 * 判断是否允许对数据元素的子元素排序，默认返回 true，可重写屏蔽孩子排序
			 * @param {ht.Data} parent 数据元素
			 * @return {Boolean} 是否允许排序
			 */
			isChildrenSortable(parent: ht.Data): boolean;

			/**
			 * 判断数据元素是否展开
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否展开
			 */
			isExpanded(data: ht.Data): boolean;

			/**
			 * 判断根节点是否可见
			 * @return {Boolean}
			 */
			isRootVisible(): boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas，{@link ht.ui.TreeView#invalidateModel invalidateModel} 的缩写
			 */
			ivm(): void;

			/**
			 * 平移组件以确保数据元素在可见区域内
			 * @param {ht.Data} data 数据元素
			 */
			makeVisible(data: ht.Data): void;

			/**
			 * 数据元素被点击时回调，可重写做后续处理
			 * @param {ht.Data} data 被点击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataClicked(data: ht.Data, e: object): void;

			/**
			 * 数据元素被双击时回调，可重写做后续处理
			 * @param {ht.Data} data 双击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataDoubleClicked(data: ht.Data, e: object): void;

			/**
			 * 合并数据元素时调用，可重写做后续处理
			 * @param {ht.Data} data 数据元素
			 */
			onCollapsed(data: ht.Data): void;

			/**
			 * 展开数据元素时调用，可重写做后续处理
			 * @param {ht.Data} data 数据元素
			 */
			onExpanded(data: ht.Data): void;

			/**
			 * 合并数据元素(如果数据元素有子元素并处于展开状态)
			 * @param {ht.Data} data 数据元素
			 */
			collapse(data: ht.Data): void;

			/**
			 * 合并所有数据元素
			 */
			collapseAll(): void;

			/**
			 * 展开数据元素(如果数据元素有子元素并且处于合并状态)
			 * @param {ht.Data} data 数据元素
			 */
			expand(data: ht.Data): void;

			/**
			 * 展开所有数据元素
			 * @param {ht.Data} {data} 如果指定此参数，则只展开此节点以及此节点下的所有子孙节点；否则展开所有数据元素
			 */
			expandAll(data: ht.Data): void;

			/**
			 * 展开或合并数据元素
			 * @param {ht.Data} data 数据元素
			 */
			toggle(data: ht.Data): void;

			/**
			 * 删除底层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 删除所有选中的数据元素
			 */
			removeSelection(): void;

			/**
			 * 删除顶层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 平移(滚动)组件至指定的行
			 * @param {Number} index 行索引
			 */
			scrollToIndex(index: number): void;

			/**
			 * 选中所有数据元素
			 */
			selectAll(): void;

			/**
			 * 设置当选中数据元素，是否自动平移(滚动)组件以确保该数据元素出现在可见区域内
			 * @param {Boolean} v 是否自动显示选中的数据元素
			 */
			setAutoMakeVisible(v: boolean): void;

			/**
			 * 设置 check 模式
			 * @param {String|null} checkMode
			 * 
			 * null：默认值，不启用 check 选择模式
			 * default：check 模式的默认选择方式，即单击选中或取消选中，只影响当前点击中的数据元素
			 * children：该 check 模式将同时影响点击中的数据元素及其孩子元素
			 * descendant：该 check 模式将同时影响点击中的数据元素及其所有子孙元素
			 * all：该 check 模式将同时影响点击中的数据元素及其所有父辈和子孙元素
			 */
			setCheckMode(checkMode: string | null): void;

			/**
			 * 设置绑定的数据模型
			 * @param {ht.DataModel} dataModel 数据模型
			 */
			setDataModel(dataModel: ht.DataModel): void;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数设置 focus 状态数据元素
			 * @param {ht.Data} data 数据元素
			 */
			setFocusData(data: ht.Data): void;

			/**
			 * 根据 id 设置 focus 的数据元素
			 * @param {String|Number} id 数据元素的id
			 */
			setFocusDataById(id: string | number): void;

			/**
			 * 设置数据元素的文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置 hover 状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置选中状态文字颜色
			 * @param {color} color 颜色值
			 */
			setSelectLabelColor(color: string): void;

			/**
			 * 设置数据元素的文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置行线颜色
			 * @param {color} color 颜色值
			 */
			setRowLineColor(color: string): void;

			/**
			 * 设置行线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRowLineVisible(visible: boolean): void;

			/**
			 * 设置选择过滤器函数
			 * @param {function} func 过滤器函数
			 */
			setSelectableFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 设置行选中背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setSelectRowBackground(background: string | object): void;

			/**
			 * 设置行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置组件是否共享选中模型
			 * @param {Boolean} v 是否共享选中模型
			 */
			setSelectionModelShared(v: boolean): void;

			/**
			 * 设置排序函数
			 * @param {function} func 排序函数
			 */
			setSortFunc(func: (a: ht.Data, b: ht.Data) => boolean): void;

			/**
			 * 设置可见过滤器
			 * @param {function} func 过滤器函数
			 */
			setVisibleFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 获取选中模型，{@link ht.ui.ListView#getSelectionModel getSelectionModel}的缩写
			 * @return {ht.SelectionModel}
			 */
			sm(): ht.SelectionModel;

			/**
			 * 设置选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOnIcon(icon: string | object): void;

			/**
			 * 设置选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOnIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOffIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOffIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置半选中状态的图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setIndeterminateIcon(icon: string | object): void;

			/**
			 * 设置半选中状态的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIndeterminateIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setExpandIcon(icon: string | object): void;

			/**
			 * 设置展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverExpandIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 select 状态的展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSelectExpandIcon(icon: string | object): void;

			/**
			 * 设置 select 状态的展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCollapseIcon(icon: string | object): void;

			/**
			 * 设置合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverCollapseIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 select 状态的合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSelectCollapseIcon(icon: string | object): void;

			/**
			 * 设置 select 状态的合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置编辑器
			 * @param {String|function} editorClass 编辑器类或类名
			 */
			setEditorClass(editorClass: string | Function): void;

			/**
			 * 设置是否可编辑
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置行高
			 * @param {Number} height 高度值
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @param {function} func 行高函数
			 * @example
			 * list.setRowHeightFunc(function(data) {
			 * 		if (data.getId() === 1) return 50;
			 * 		else return 24;
			 * });
			 */
			setRowHeightFunc(func: (data: ht.Data) => number): void;

			/**
			 * 设置图标之间的距离
			 * @param {Number} gap 距离值
			 */
			setIconGap(gap: number): void;

			/**
			 * 设置数据元素的图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置数据元素的图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置不同层次的缩进值
			 * @param {Number} indent 缩进值
			 */
			setIndent(indent: number): void;

			/**
			 * 设置行缩进值；注意和 setIndent 的区别：rowIndent 控制所有行的缩进，而 indent 一般用于控制子行相对于父行的缩进
			 * @param {Number} rowIndent 缩进值
			 */
			setRowIndent(rowIndent: number): void;

			/**
			 * 设置计算 preferredSize 时要限制的数据行数；例如参数为 10，表示根据前 10 行数据的高度计算 preferredHeight
			 * @param {Number} limit 限制行数
			 */
			setPreferredSizeRowCountLimit(limit: number): void;

			/**
			 * 设置延迟加载器
			 * @param {Object} loader
			 * @example // 示例：
			 * treeView.setLoader({
			 * 	load: function(data) {
			 * 		// 展开此数据元素时回调，可用于加载子节点
			 * 	},
			 * 	isLoaded: function(data) {
			 * 		// 返回子结点是否已加载
			 * 	}
			 * });
			 */
			setLoader(loader: {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			}): void;

			/**
			 * 指定根节点，默认为空，从 DataModel#getRoots() 的对象开始展示
			 * @param {ht.Data} root 根节点
			 */
			setRootData(root: ht.Data): void;

			/**
			 * 设置根节点是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRootVisible(visible: boolean): void;

			/**
			 * 获取编辑组件的属性，默认返回 data.s('editorViewProperties')
			 * @param {ht.Data} 数据元素
			 */
			getEditorViewProperties(data: ht.Data): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}] 或者 { name: 'Root', children: [ {name: 'Child1'} ]}
			 */
			setDatas(datas: Array<object>): void;

			/**
			 * 获取编辑器验证函数
			 * @return {Function} 数据验证函数
			 */
			getEditorValidator(): Function;

			/**
			 * 设置编辑器验证函数
			 * @param {Function} validator 数据验证函数，格式为：function(olodValue, newValue, data, [column], editor, editorView, endEdit) {}
			 * 其中最后一个参数 endEdit 表示是否要结束编辑，为 false 表示用户不打算结束编辑(比如假设 StringEditor 中文本框的 instant 为 true，每输入一个字符都会用 validator 验证且 endEdit 参数为 fale)
			 * 返回值为 true 表示 newValue 格式合法
			 * 返回值为 false 表示 newValue 格式不合法，同时阻止默认的停止编辑行为(让用户继续编辑)
			 * 返回值为 end 表示 newValue 不合法，同时结束编辑(仅在 endEdit 为 true 时起作用)
			 */
			setEditorValidator(validator: (olodValue: any, newValue: any, data: ht.Data, column: ht.Column, editor: ht.ui.editor.Editor, editorView: ht.ui.View, endEdit: boolean) => boolean | string): void;

			/**
			 * 获取 icon 拉伸方式
			 * @return {String} 拉伸方式
			 */
			getIconStretch(): string;

			/**
			 * 设置 icon 拉伸方式
			 * @param {String|null} stretch 拉伸方式：uniform|centerUniform|center|fill|null
			 */
			setIconStretch(stretch: string | null): void;

			/**
			 * 获取 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getFocusRowBackground(): string | object;

			/**
			 * 获取 check 模式下，点击行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getFocusRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setFocusRowBackground(background: string | object): void;

			/**
			 * 设置 check 模式下，点击行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setFocusRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getRowBackground(): string | object;

			/**
			 * 获取行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setRowBackground(background: string | object): void;

			/**
			 * 设置行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 模拟鼠标点击勾选一个节点
			 * @param {ht.Data} data 节点
			 */
			checkData(data: ht.Data): void;

			/**
			 * 模拟鼠标点击勾选一批节点
			 * @param {Array} datas 节点数组
			 */
			checkDatas(datas: Array<ht.Data>): void;
		}

		/**
		 * 树表组件，以树和表格的组合方式呈现 DataModel 中数据元素属性及父子关系
		 * @param {ht.DataModel|Object} dataModel 绑定的数据模型或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class TreeTableView extends View {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 获取计算 preferredSize 时要限制的数据行数
			 * @return {Number} 限制行数
			 */
			getPreferredSizeRowCountLimit(): number;

			/**
			 * 是否允许拖拽平移
			 * @return {Boolean} 是否允许拖拽平移
			 */
			isPannable(): boolean;

			/**
			 * 是否启用拖拽
			 * @return {Boolean} 是否启用拖拽
			 */
			isDragEnabled(): boolean;

			/**
			 * 判断行是否可以拖动；默认返回 true(即所有的行都可以拖动)，可重写将某些行设为不可拖动
			 * @param {ht.Data} data 要拖动的行
			 * @param {ht.List} selection 当前选中的行
			 * @param {Event} e DOM 事件对象
			 * @return {Boolean} 行是否可以拖动
			 */
			isDraggable(data: ht.Data, selection: ht.List, e: object): boolean;

			/**
			 * 是否接受拖拽
			 * @return {Boolean} 是否接受拖拽
			 */
			isDropEnabled(): boolean;

			/**
			 * 接受拖拽数据；可重写此函数，根据拖拽事件加业务判断是否接受拖拽数据
			 * @param {Event} e 拖拽事件，格式为：{source: source, target: target, data: data, kind: 'dragEnter', nativeEvent: event}
			 */
			acceptDrop(event: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}): void;

			/**
			 * 处理拖拽数据
			 * 如果数据来自自身，则调整节点顺序
			 * 如果数据来自其它列表了类组件，则将节点移动到本组件中（其它列表中删除）
			 * 如果来自其它类型的组件，需要重写此函数处理
			 * @param {Event} e 拖拽事件对象，格式为：{source: source, target: target, data: data, kind: 'dragCompleted', nativeEvent: event}
			 * @param {Object} datas 节点列表或拖拽数据
			 * @param {String} refType 拖拽目标相对在 refData 的位置(up、down、append)，一般无需关心此参数
			 * @param {ht.Data} refData 拖拽目标相对定位的节点，一般无需关心此参数
			 */
			handleDrop(dragEvent: {
				source: ht.ui.View,
				target: ht.ui.ListView,
				data: {
					data: ht.Data,
					selection: ht.List
				},
				nativeEvent: MouseEvent | TouchEvent
			}, datas: ht.Data | Array<ht.Data>, refType: string, refData: ht.Data): void;

			/**
			 * 当用户点击鼠标时，会调用此函数将数据行选中；可重写此函数实现选中过滤功能，比如点击在某些区域不要选中
			 * @param {Event} e 鼠标事件对象
			 * @param {ht.Data} data 要选中的数据行
			 */
			handleSelect(e: MouseEvent | TouchEvent, data: ht.Data): void;

			/**
			 * 获取拖拽提示线颜色
			 * @return {color} 颜色值
			 */
			getDropLineColor(): string;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: ht.Data): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: ht.Data): void;

			/**
			 * 锁定列的阴影是否可见，可重写实现自定义的阴影是否可见逻辑
			 * @param {Number} scrollBarIndent 滚动条缩进
			 * @param {Number} translateX 水平滚动值
			 * @example
			 * // 阴影始终可见
			 * treeTableView.isFixedShadowVisible = function(indent, translateX) {
			 *      if (!isNaN(indent)) return true;
			 * }
			 */
			isFixedShadowVisible(scrollBarIndent: number, translateX: number): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置计算 preferredSize 时要限制的数据行数；例如参数为 10，表示根据前 10 行数据的高度计算 preferredHeight
			 * @param {Number} limit 限制行数
			 */
			setPreferredSizeRowCountLimit(limit: number): void;

			/**
			 * 设置是否允许拖拽平移
			 * @param {Boolean} pannable 是否允许拖拽平移
			 */
			setPannable(pannable: boolean): void;

			/**
			 * 设置是否启用拖拽
			 * @param {Boolean} enabled 是否启用拖拽
			 */
			setDragEnabled(enabled: boolean): void;

			/**
			 * 设置是否接受拖拽
			 * @param {Boolean} enabled 是否接受拖拽
			 */
			setDropEnabled(enabled: boolean): void;

			/**
			 * 设置拖拽提示线颜色
			 * @param {color} color 颜色值
			 */
			setDropLineColor(color: string): void;

			/**
			 * 生成拖拽图片
			 * @param {ht.Data} data 开始拖拽的节点
			 * @param {ht.List} selection 开始拖拽时选中的节点列表
			 * @return {HTMLCanvasElement|HTMLImageElement|HTVector|String} 图片，可以是 Canvas 对象、Image 对象、矢量对象或注册的图片名称
			 */
			createDragImage(data: ht.Data, selection: ht.List): string | object;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取工具提示文本内容，默认取出鼠标下的数据元素 data，然后返回 data.getToolTip()
			 * @param {Event} e 事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(e: object): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示，同 setToolTipEnabled
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示，同 setToolTipEnabled
			 */
			disableToolTip(): void;

			/**
			 * 增加底层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，底层绘制器绘制在组件最下面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * treeTableView.addBottomPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 增加顶层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，顶层绘制器绘制在组件最上面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * treeTableView.addTopPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 获取或设置数据模型，没有参数时相当于 {@link ht.ui.TreeTableView#getDataModel getDataModel}，有参数时相当于 {@link ht.ui.TreeTableView#setDataModel setDataModel}
			 * @param {ht.DataModel} [dataModel] 数据模型
			 * @return {ht.DataModel} dataModel
			 */
			dm(dataModel?: ht.DataModel): ht.DataModel;

			/**
			 * 绘制数据元素的图标
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 */
			drawIcon(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, width: number, height: number): void;

			/**
			 * 绘制数据元素的文本；注意：label 没有 width 参数限制
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} height 绘制范围的高度
			 */
			drawLabel(g: CanvasRenderingContext2D, data: ht.Data, x: number, y: number, height: number): void;

			/**
			 * 绘制行背景，默认仅在选中行时填充选中背景以及 hover 时填充 hover 背景，可重写自定义
			 * @param {ht.ui.drawable.Drawable} drawable Drawable 对象
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} width 绘制范围的宽度
			 * @param {Number} height 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 */
			drawRowBackground(drawable: ht.ui.drawable.Drawable, x: number, y: number, width: number, height: number, data: ht.Data): void;

			/**
			 * 绘制单元格，可重写自定义单元格渲染，如果返回值为 DOM 对象，则使用该 DOM 元素作为渲染器
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.Data} data 数据元素
			 * @param {Boolean} selected 数据元素是否选中
			 * @param {ht.ui.Column} column 列
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} width 绘制的宽度
			 * @param {Number} height 绘制的高度
			 * @return {HTMLElement} DOM 渲染器
			 */
			drawCell(g: CanvasRenderingContext2D, data: ht.Data, selected: boolean, column: ht.ui.Column, x: number, y: number, width: number, height: number): void | ht.View | HTMLElement;

			/**
			 * 获取数据元素图标的染色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('body.color')
			 */
			getBodyColor(data: ht.Data): string;

			/**
			 * 获取数据元素图标的边框色，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值，默认返回 data.s('border.color')
			 */
			getBorderColor(data: ht.Data): string;

			/**
			 * 获取选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOnIcon(): string | object;

			/**
			 * 获取选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOnIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的单选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getRadioOffIcon(): string | object;

			/**
			 * 获取非选中状态的单选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getRadioOffIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @param {ht.Data} 数据行
			 * @param {ht.ui.Column} 数据列
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(data: ht.Data, column: ht.ui.Column): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @param {ht.Data} 数据行
			 * @param {ht.ui.Column} 数据列
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(data: ht.Data, column: ht.ui.Column): ht.ui.drawable.Drawable;

			/**
			 * 获取半选中状态的图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIndeterminateIcon(): string | object;

			/**
			 * 获取半选中状态的图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIndeterminateIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getExpandIcon(): string | object;

			/**
			 * 获取展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverExpandIcon(): string | object;

			/**
			 * 获取 hover 状态的展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 select 状态的展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectExpandIcon(): string | object;

			/**
			 * 获取 select 状态的展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCollapseIcon(): string | object;

			/**
			 * 获取合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态的合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getHoverCollapseIcon(): string | object;

			/**
			 * 获取 hover 状态的合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getHoverCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 select 状态的合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getSelectCollapseIcon(): string | object;

			/**
			 * 获取 select 状态的合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getSelectCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 传入逻辑坐标点或者交互事件对象，返回坐标下的数据元素
			 * @param {Object|Event} pointOrEvent 逻辑坐标点或交互事件对象(如鼠标事件对象)
			 * @return {ht.Data} 坐标下的数据元素
			 */
			getDataAt(pointOrEvent: MouseEvent | TouchEvent | {
				x: number,
				y: number,
				[propName: string]: any
			}): ht.Data;

			/**
			 * 获取交互事件所在的列
			 * @param {Event} e 鼠标或 Touch 事件
			 * @return {ht.ui.Column}
			 */
			getColumnAt(e: MouseEvent | TouchEvent): ht.ui.Column;

			/**
			 * 返回树表组件默认插入的树列，该列显示树层次结构
			 * @return {ht.ui.Column}
			 */
			getTreeColumn(): ht.ui.Column;

			/**
			 * 判断列线是否可见
			 * @return {Boolean} 列线是否可见
			 */
			isColumnLineVisible(): boolean;

			/**
			 * 获取列线颜色
			 * @return {color} 颜色值
			 */
			getColumnLineColor(): string;

			/**
			 * 获取列模型，列模型用于存储 Column 列对象信息
			 * @return {ht.DataModel} 列模型
			 */
			getColumnModel(): ht.DataModel;

			/**
			 * 默认返回 sortFunc 函数，当 sortColumn 不为空时将返回其对应的排序函数
			 * @return {function} 排序函数
			 */
			getCurrentSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 返回不同层次之间的缩进值
			 * @return {Number} 缩进值
			 */
			getIndent(): number;

			/**
			 * 获取编辑器，可重写根据不同的数据元素返回不同的编辑器
			 * @param {ht.Data} [data] 数据元素
			 * @return {String|function} 编辑器类或类名
			 */
			getEditorClass(data?: ht.Data): string | Function;

			/**
			 * 获取绑定的数据模型
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取当前可见区域的结束行索引
			 * @return {Number} 索引
			 */
			getEndRowIndex(): number;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数获取 focus 状态数据元素
			 * @return {ht.Data} 数据元素
			 */
			getFocusData(): ht.Data;

			/**
			 * 获取 hover 状态的数据元素
			 * @return {ht.Data} 数据元素
			 */
			getHoverData(): ht.Data;

			/**
			 * 获取数据元素对应的图标，默认返回 data.getIcon()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 图标
			 */
			getIcon(data: ht.Data): string | object;

			/**
			 * 返回图标之间的距离
			 * @return {Number} 距离值
			 */
			getIconGap(): number;

			/**
			 * 返回数据元素的图标宽度
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回数据元素的图标高度
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取数据元素显示的文本，默认返回 data.toLabel()，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {String} 文本内容
			 */
			getLabel(data: ht.Data): string;

			/**
			 * 获取数据元素的文本颜色
			 * @return {color} 颜色值
			 */
			getLabelColor(): string;

			/**
			 * 获取 hover 状态下文本的颜色
			 * @return {color} 颜色值
			 */
			getHoverLabelColor(): string;

			/**
			 * 获取选中状态下文本的颜色
			 * @return {color} 颜色值
			 */
			getSelectLabelColor(): string;

			/**
			 * 获取数据元素的文本颜色，默认实现根据选中状态返回 labelColor 或 hoverLabelColor 或 selectLabelColor，可重写自定义
			 * @param {ht.Data} data 数据元素
			 * @return {color} 颜色值
			 */
			getCurrentLabelColor(data: ht.Data): string;

			/**
			 * 获取数据元素的文本字体，可重写自定义
			 * @return {String} 文本字体
			 */
			getLabelFont(): string;

			/**
			 * 获取锁定列的阴影颜色
			 * @return {color} 颜色值
			 */
			getFixedShadow(): string;

			/**
			 * 获取当前显示的数据元素集合，该集合已被排序和过滤
			 * @return {ht.List}
			 */
			getRowDatas(): ht.List;

			/**
			 * 获取所有可显示的数据元素集合，该集合已被排序和过滤(与 rowDatas 相比，此属性包含被折叠暂时不显示的数据元素)
			 * @return {ht.List}
			 */
			getAllRowDatas(): ht.List;

			/**
			 * 获取行高
			 * @return {Number} 行高
			 */
			getRowHeight(): number;

			/**
			 * 获取行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @return {function} 行高函数
			 */
			getRowHeightFunc(): (data: ht.Data) => number;

			/**
			 * 获取数据元素的索引
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 索引值
			 */
			getRowIndex(data: ht.Data): number;

			/**
			 * 判断行线是否可见，默认为 true
			 * @return {Boolean} 行线是否可见
			 */
			isRowLineVisible(): boolean;

			/**
			 * 获取行线颜色
			 * @return {color} 颜色值
			 */
			getRowLineColor(): string;

			/**
			 * 返回总行数
			 * @return {Number} 行数
			 */
			getRowSize(): number;

			/**
			 * 获取选择过滤器函数
			 * @return {function} 选择过滤器函数
			 */
			getSelectableFunc(): (data: ht.Data) => boolean;

			/**
			 * 获取行选中背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectRowBackground(): string | object;

			/**
			 * 获取行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 判断在 check 模式下，是否点击中了 check 区域
			 * @param {Event} e 事件对象
			 * @param {Event} [data] 数据元素
			 * @return {Boolean} 是否点击中 check 区域
			 */
			checkHitTest(e: object, data?: ht.Data): boolean;

			/**
			 * 判断是否点击中了展开合并图标
			 * @param {Event} e 事件对象
			 * @param {Event} [data] 数据元素
			 * @return {Boolean} 是否点击中展开合并图标
			 */
			toggleHitTest(e: object, data?: ht.Data): boolean;

			/**
			 * 选中指定数据元素的前一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectPrevious(view: ht.Data): void;

			/**
			 * 选中指定数据元素的后一个数据元素
			 * @param {ht.Data} data 数据元素
			 */
			selectNext(view: ht.Data): void;

			/**
			 * 获取选中模型
			 * @return {ht.SelectionModel}
			 */
			getSelectionModel(): ht.SelectionModel;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取当前排序列
			 * @return {ht.ui.Column} 排序列
			 */
			getSortColumn(): ht.ui.Column;

			/**
			 * 获取排序方式
			 * none: 不允许排序
			 * bistate: 点击表头时正序和倒序两种方式之间切换
			 * tristate: 点击表头时正序、倒序、不排序三种方式之间切换
			 * @return {String} 排序方式
			 */
			getSortMode(): string;

			/**
			 * 获取当前可见区域的起始行索引
			 * @return {Number} 索引值
			 */
			getStartRowIndex(): number;

			/**
			 * 获取可见过滤器函数
			 * @return {function} 可见过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas
			 */
			invalidateModel(): void;

			/**
			 * 选中数据元素时，是否自动平移组件以确保该元素出现在可见区域内
			 * @return {Boolean}
			 */
			isAutoMakeVisible(): boolean;

			/**
			 * 获取 check 模式
			 * null：默认值，不启用 check 选择模式
			 * default：check 模式的默认选择方式，即单击选中或取消选中，只影响当前点击中的数据元素
			 * children：该 check 模式将同时影响点击中的数据元素及其孩子元素
			 * descendant：该 check 模式将同时影响点击中的数据元素及其所有子孙元素
			 * all：该 check 模式将同时影响点击中的数据元素及其所有父辈和子孙元素
			 * @return {String|null} check 模式
			 */
			getCheckMode(): string | null;

			/**
			 * 判断数据元素是否可被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否可被选中
			 */
			isSelectable(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否被选中
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isSelected(data: ht.Data): boolean;

			/**
			 * 判断数据元素是否处于半选中状态
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否被选中
			 */
			isIndeterminateSelected(data: ht.Data): boolean;

			/**
			 * 根据 id 判断数据元素是否被选中
			 * @param {String|Number} id 数据元素 id
			 * @return {Boolean} 是否被选中
			 */
			isSelectedById(id: string | number): boolean;

			/**
			 * 判断数据元素是否可编辑
			 * @param {Event} e 交互事件
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可编辑
			 */
			isDataEditable(e: object, data?: ht.Data): boolean;

			/**
			 * 开始编辑数据，可以调用这个函数手动启动编辑
			 * @param {ht.Data} data 数据元素
			 * @param {Event|ht.ui.Column} 事件对象或 Column 实例
			 * @param {String|Class|ht.ui.editor.Editor} editor 编辑器类或类名或实例
			 */
			beginEdit(data: ht.Data, column: object | ht.ui.Column, editor: string | Function | ht.ui.editor.Editor): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑
			 * @param {Boolean} setValue 是否将 Editor 中的值同步到模型中，如果为 false，Editor 中的值被丢弃
			 */
			endEdit(setValue: boolean): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑，重写此函数可以实现编辑数据验证
			 * @param {Object} value 单元格的值
			 * @param {Boolean} saveValue 是否保存值
			 * @param {ht.Data} data 正在编辑的数据行
			 * @param {ht.ui.Column} column 正在编辑的数列
			 * @example
			 * var oldEndEditImpl = tableView.endEditImpl;
			 * tableView.endEditImpl = function(value, saveValue, data, column) {
			 * if (column.getName() === 'name') {
			 *      if (value === '1') {
			 *          // 数据不合法，保持编辑状态
			 *          return;
			 *      }
			 *      else if (value === '2') {
			 *          // 数据不合法，丢掉编辑值，同时结束编辑
			 *          oldEndEditImpl.call(this, value, false, data, column);
			 *          return;
			 *      }
			 *  }
			 *  // 数据正常，结束编辑
			 *  oldEndEditImpl.call(this, value, saveValue, data, column);
			 * 
			 * }
			 */
			endEditImpl(value: any, saveValue: boolean, data: ht.Data, column: ht.ui.Column): void;

			/**
			 * 是否正在编辑数据
			 * @return {Boolean} 正在编辑数据
			 */
			isEditing(): boolean;

			/**
			 * 获取编辑器
			 * @return {ht.ui.editor.Editor} 编辑器实例
			 */
			getEditor(): ht.ui.editor.Editor;

			/**
			 * 当前组件是否共享选中模型
			 * @return {Boolean}
			 */
			isSelectionModelShared(): boolean;

			/**
			 * 是否启用批量编辑
			 * @return {Boolean} 是否批量编辑
			 */
			isBatchEditable(): boolean;

			/**
			 * 判断数据元素是否可见；如果参数为空，表示当前组件是否可见
			 * @param {ht.Data} [data] 数据元素
			 * @return {Boolean} 是否可见
			 */
			isVisible(data?: ht.Data): boolean;

			/**
			 * 获取数据元素的缩减层次，一般结合 indent 参数用于绘制
			 * @param {ht.Data} data 数据元素
			 * @return {Number} 层次
			 */
			getLevel(data: ht.Data): number;

			/**
			 * 获取延迟加载器
			 * @return {Object}
			 */
			getLoader(): {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			};

			/**
			 * 获取根节点，默认为空，从DataModel#getRoots() 的对象开始展示
			 * @return {ht.Data} 根节点
			 */
			getRootData(): ht.Data;

			/**
			 * 判断是否允许对数据元素的子元素排序，默认返回 true，可重写屏蔽孩子排序
			 * @param {ht.Data} parent 数据元素
			 * @return {Boolean} 是否允许排序
			 */
			isChildrenSortable(parent: ht.Data): boolean;

			/**
			 * 判断数据元素是否展开
			 * @param {ht.Data} data 数据元素
			 * @return {Boolean} 是否展开
			 */
			isExpanded(data: ht.Data): boolean;

			/**
			 * 判断根节点是否可见
			 * @return {Boolean}
			 */
			isRootVisible(): boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rowDatas，{@link ht.ui.TreeTableView#invalidateModel invalidateModel} 的缩写
			 */
			ivm(): void;

			/**
			 * 平移组件以确保数据元素在可见区域内
			 * @param {ht.Data} data 数据元素
			 */
			makeVisible(data: ht.Data): void;

			/**
			 * 平移组件以确保数据列在可见区域内
			 * @param {ht.ui.Column} column 列对象
			 */
			makeColumnVisible(column: ht.ui.Column): void;

			/**
			 * 数据元素被点击时回调，可重写做后续处理
			 * @param {ht.Data} data 被点击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataClicked(data: ht.Data, e: object): void;

			/**
			 * 数据元素被双击时回调，可重写做后续处理
			 * @param {ht.Data} data 双击的数据元素
			 * @param {Event} e 事件对象
			 */
			onDataDoubleClicked(data: ht.Data, e: object): void;

			/**
			 * 合并数据元素时调用，可重写做后续处理
			 * @param {ht.Data} data 数据元素
			 */
			onCollapsed(data: ht.Data): void;

			/**
			 * 展开数据元素时调用，可重写做后续处理
			 * @param {ht.Data} data 数据元素
			 */
			onExpanded(data: ht.Data): void;

			/**
			 * 合并数据元素(如果数据元素有子元素并处于展开状态)
			 * @param {ht.Data} data 数据元素
			 */
			collapse(data: ht.Data): void;

			/**
			 * 合并所有数据元素
			 */
			collapseAll(): void;

			/**
			 * 展开数据元素(如果数据元素有子元素并且处于合并状态)
			 * @param {ht.Data} data 数据元素
			 */
			expand(data: ht.Data): void;

			/**
			 * 展开所有数据元素
			 * @param {ht.Data} {data} 如果指定此参数，则只展开此节点以及此节点下的所有子孙节点；否则展开所有数据元素
			 */
			expandAll(data: ht.Data): void;

			/**
			 * 展开或合并数据元素
			 * @param {ht.Data} data 数据元素
			 */
			toggle(data: ht.Data): void;

			/**
			 * 删除底层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 删除所有选中的数据元素
			 */
			removeSelection(): void;

			/**
			 * 删除顶层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 平移(滚动)组件至指定的行
			 * @param {Number} index 行索引
			 */
			scrollToIndex(index: number): void;

			/**
			 * 选中所有数据元素
			 */
			selectAll(): void;

			/**
			 * 设置当选中数据元素，是否自动平移(滚动)组件以确保该数据元素出现在可见区域内
			 * @param {Boolean} v 是否自动显示选中的数据元素
			 */
			setAutoMakeVisible(v: boolean): void;

			/**
			 * 设置 check 模式
			 * @param {String|null} checkMode
			 * 
			 * null：默认值，不启用 check 选择模式
			 * default：check 模式的默认选择方式，即单击选中或取消选中，只影响当前点击中的数据元素
			 * children：该 check 模式将同时影响点击中的数据元素及其孩子元素
			 * descendant：该 check 模式将同时影响点击中的数据元素及其所有子孙元素
			 * all：该 check 模式将同时影响点击中的数据元素及其所有父辈和子孙元素
			 */
			setCheckMode(checkMode: string | null): void;

			/**
			 * 设置绑定的数据模型
			 * @param {ht.DataModel} dataModel 数据模型
			 */
			setDataModel(dataModel: ht.DataModel): void;

			/**
			 * 在 check 模式下，点击一个数据元素使其背景变化但并不选中它，此时它处于 focus 状态
			 * 此函数设置 focus 状态数据元素
			 * @param {ht.Data} data 数据元素
			 */
			setFocusData(data: ht.Data): void;

			/**
			 * 根据 id 设置 focus 的数据元素
			 * @param {String|Number} id 数据元素的id
			 */
			setFocusDataById(id: string | number): void;

			/**
			 * 设置数据元素的文本颜色
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置 hover 状态下的文字颜色
			 * @param {color} color 颜色值
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置行label文字选中颜色
			 * @param {color} color 颜色值
			 */
			setSelectLabelColor(color: string): void;

			/**
			 * 设置数据元素的文字字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 设置锁定列的阴影颜色
			 * @param {color} color 颜色值
			 */
			setFixedShadow(color: string): void;

			/**
			 * 设置行线颜色
			 * @param {color} color 颜色值
			 */
			setRowLineColor(color: string): void;

			/**
			 * 设置行线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRowLineVisible(visible: boolean): void;

			/**
			 * 设置选择过滤器函数
			 * @param {function} func 过滤器函数
			 */
			setSelectableFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 设置行选中背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setSelectRowBackground(background: string | object): void;

			/**
			 * 设置行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置组件是否共享选中模型
			 * @param {Boolean} v 是否共享选中模型
			 */
			setSelectionModelShared(v: boolean): void;

			/**
			 * 设置排序函数
			 * @param {function} func 排序函数
			 */
			setSortFunc(func: (a: ht.Data, b: ht.Data) => boolean): void;

			/**
			 * 设置可见过滤器
			 * @param {function} func 过滤器函数
			 */
			setVisibleFunc(func: (data: ht.Data) => boolean): void;

			/**
			 * 获取选中模型，{@link ht.ui.TreeTableView#getSelectionModel getSelectionModel}的缩写
			 * @return {ht.SelectionModel}
			 */
			sm(): ht.SelectionModel;

			/**
			 * 设置选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOnIcon(icon: string | object): void;

			/**
			 * 设置选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOnIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的单选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setRadioOffIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的单选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setRadioOffIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置半选中状态的图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setIndeterminateIcon(icon: string | object): void;

			/**
			 * 设置半选中状态的图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIndeterminateIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setExpandIcon(icon: string | object): void;

			/**
			 * 设置展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverExpandIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 select 状态的展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSelectExpandIcon(icon: string | object): void;

			/**
			 * 设置 select 状态的展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCollapseIcon(icon: string | object): void;

			/**
			 * 设置合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态的合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setHoverCollapseIcon(icon: string | object): void;

			/**
			 * 设置 hover 状态的合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setHoverCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 select 状态的合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setSelectCollapseIcon(icon: string | object): void;

			/**
			 * 设置 select 状态的合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setSelectCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置编辑器
			 * @param {String|function} editorClass 编辑器类或类名
			 */
			setEditorClass(editorClass: string | Function): void;

			/**
			 * 设置是否可编辑
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置行高
			 * @param {Number} height 高度值
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置行高函数，函数内可以根据不同的数据元素返回不同的高度值
			 * @param {function} func 行高函数
			 * @example
			 * treeTableView.setRowHeightFunc(function(data) {
			 * 		if (data.getId() === 1) return 50;
			 * 		else return 24;
			 * });
			 */
			setRowHeightFunc(func: (data: ht.Data) => number): void;

			/**
			 * 设置图标之间的距离
			 * @param {Number} gap 距离值
			 */
			setIconGap(gap: number): void;

			/**
			 * 设置数据元素的图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置数据元素的图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置排序列
			 * @param {ht.ui.Column} column 排序列
			 */
			setSortColumn(column: ht.ui.Column): void;

			/**
			 * 设置排序方式
			 * @param {String} mode
			 * 
			 * none: 不允许排序
			 * bistate: 点击表头时正序和倒序两种方式之间切换
			 * tristate: 点击表头时正序、倒序、不排序三种方式之间切换
			 */
			setSortMode(mode: string): void;

			/**
			 * 设置列线颜色
			 * @param {color} color 颜色值
			 */
			setColumnLineColor(color: string): void;

			/**
			 * 设置列线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setColumnLineVisible(visible: boolean): void;

			/**
			 * 设置列模型，列模型用于存储 Column 列对象信息
			 * @param {ht.DataModel} model 列模型
			 */
			setColumnModel(model: ht.DataModel): void;

			/**
			 * 以 json 的方式配置表格中的列
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tableView.setColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			setColumns(columns: Array<object>): void;

			/**
			 * 以 json 的方式配置表格中的列(新增)
			 * @param {Array} columns json 列
			 * @example // 示例：
			 * tableView.addColumns([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			addColumns(columns: Array<object>): void;

			/**
			 * 设置是否启用批量编辑
			 * @param {Boolean} batchEditable 是否启用批量编辑
			 */
			setBatchEditable(batchEditable: boolean): void;

			/**
			 * 设置不同层次的缩进值
			 * @param {Number} indent 缩进值
			 */
			setIndent(indent: number): void;

			/**
			 * 设置延迟加载器
			 * @param {Object} loader
			 * @example // 示例：
			 * treeView.setLoader({
			 * 	load: function(data) {
			 * 		// 展开此数据元素时回调，可用于加载子节点
			 * 	},
			 * 	isLoaded: function(data) {
			 * 		// 返回子结点是否已加载
			 * 	}
			 * });
			 */
			setLoader(loader: {
				isLoaded: (data: object) => boolean,
				load: (data: object, callback: Function) => void
			}): void;

			/**
			 * 指定根节点，默认为空，从 DataModel#getRoots() 的对象开始展示
			 * @param {ht.Data} root 根节点
			 */
			setRootData(root: ht.Data): void;

			/**
			 * 设置根节点是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRootVisible(visible: boolean): void;

			/**
			 * 获取编辑组件的属性，默认返回 column.s('editorViewProperties')
			 * @param {ht.Data} 数据元素
			 * @param {ht.ui.Column} 列
			 */
			getEditorViewProperties(data: ht.Data, column: ht.ui.Column): void;

			/**
			 * 将参数 datas 转成 ht.Data 类型并添加到 dataModel 中
			 * @param {JSON} datas 格式：[{name: 'data1'}, {name: 'data2'}] 或者 { name: 'Root', children: [ {name: 'Child1'} ]}
			 */
			setDatas(datas: Array<object>): void;

			/**
			 * 获取编辑器验证函数
			 * @return {Function} 数据验证函数
			 */
			getEditorValidator(): Function;

			/**
			 * 设置编辑器验证函数
			 * @param {Function} validator 数据验证函数，格式为：function(olodValue, newValue, data, [column], editor, editorView, endEdit) {}
			 * 其中最后一个参数 endEdit 表示是否要结束编辑，为 false 表示用户不打算结束编辑(比如假设 StringEditor 中文本框的 instant 为 true，每输入一个字符都会用 validator 验证且 endEdit 参数为 fale)
			 * 返回值为 true 表示 newValue 格式合法
			 * 返回值为 false 表示 newValue 格式不合法，同时阻止默认的停止编辑行为(让用户继续编辑)
			 * 返回值为 end 表示 newValue 不合法，同时结束编辑(仅在 endEdit 为 true 时起作用)
			 */
			setEditorValidator(validator: (olodValue: any, newValue: any, data: ht.Data, column: ht.Column, editor: ht.ui.editor.Editor, editorView: ht.ui.View, endEdit: boolean) => boolean | string): void;

			/**
			 * 获取 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getFocusRowBackground(): string | object;

			/**
			 * 获取 check 模式下，点击行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getFocusRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置 check 模式下，点击行的背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setFocusRowBackground(background: string | object): void;

			/**
			 * 设置 check 模式下，点击行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setFocusRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getRowBackground(): string | object;

			/**
			 * 获取行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setRowBackground(background: string | object): void;

			/**
			 * 设置行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 模拟鼠标点击勾选一个节点
			 * @param {ht.Data} data 节点
			 */
			checkData(data: ht.Data): void;

			/**
			 * 模拟鼠标点击勾选一批节点
			 * @param {Array} datas 节点数组
			 */
			checkDatas(datas: Array<ht.Data>): void;
		}

		/**
		 * 属性表组件，用于显示数据元素的属性，支持属性分组、排序
		 * @param {ht.DataModel|Object} dataModel 绑定的数据模型或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class PropertyView extends View {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 获取计算 preferredSize 时要限制的数据行数
			 * @return {Number} 限制行数
			 */
			getPreferredSizeRowCountLimit(): number;

			/**
			 * 是否允许拖拽平移
			 * @return {Boolean} 是否允许拖拽平移
			 */
			isPannable(): boolean;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置计算 preferredSize 时要限制的数据行数；例如参数为 10，表示根据前 10 行数据的高度计算 preferredHeight
			 * @param {Number} limit 限制行数
			 */
			setPreferredSizeRowCountLimit(limit: number): void;

			/**
			 * 设置是否允许拖拽平移
			 * @param {Boolean} pannable 是否允许拖拽平移
			 */
			setPannable(pannable: boolean): void;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取工具提示文本内容，默认取出鼠标下的数据元素 data 和 property，然后返回 property.getToolTip(data, isPropertyValue, propertyView)
			 * @param {Event} e 事件对象
			 * @return {String} 工具提示文本内容
			 */
			getToolTip(e: object): string;

			/**
			 * 是否启用工具提示
			 * @return {Boolean} 是否启用工具提示
			 */
			isToolTipEnabled(): boolean;

			/**
			 * 设置是否启用工具提示
			 * @param {Boolean} enabled 是否启用工具提示
			 */
			setToolTipEnabled(enabled: boolean): void;

			/**
			 * 启用工具提示
			 */
			enableToolTip(): void;

			/**
			 * 禁用工具提示
			 */
			disableToolTip(): void;

			/**
			 * 增加底层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，底层绘制器绘制在组件最下面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * propertyView.addBottomPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 增加顶层绘制器
			 * 开发者可以使用 Canvas 的画笔对象自由绘制任意形状，顶层绘制器绘制在组件最上面
			 * @param {function} painter 绘制器函数
			 * @example // 示例：
			 * propertyView.addTopPainter(function(g) {
			 *      g.save();
			 *      // draw...
			 *      g.restore();
			 * });
			 */
			addTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 以 json 的方式配置属性(新增)
			 * @param {Array} properties json 属性
			 * @example // 示例：
			 * propertyView.addProperties([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * },
			 * {
			 *  className: 'ht.ui.EnumProperty',
			 *  name: 'sex',
			 *  datas: [
			 *      { id: 0, label: 'Female' },
			 *      { id: 1, label: 'Male' }
			 *  ]
			 * }
			 * ]);
			 */
			addProperties(properties: Array<object>): void;

			/**
			 * 合并分组
			 * @param  {String} categoryName 分组名
			 */
			collapse(categoryName: string): void;

			/**
			 * 合并所有分组
			 */
			collapseAll(): void;

			/**
			 * 获取或设置数据模型，没有参数时相当于 {@link ht.ui.PropertyView#getDataModel getDataModel}，有参数时相当于 {@link ht.ui.PropertyView#setDataModel setDataModel}
			 * @param {ht.DataModel} [dataModel] 数据模型
			 * @return {ht.DataModel} dataModel
			 */
			dm(dataModel?: ht.DataModel): ht.DataModel;

			/**
			 * 绘制分组名，可重写自定义
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} name 分组名
			 * @param {Number} rowIndex 行索引
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} w 绘制范围的宽度
			 * @param {Number} h 绘制范围的高度
			 */
			drawCategoryName(g: CanvasRenderingContext2D, name: string, rowIndex: number, x: number, y: number, w: number, h: number): void;

			/**
			 * 绘制属性名，可重写自定义
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.ui.Property} property 属性对象
			 * @param {Number} rowIndex 行索引
			 * @param {Number} x 左上角 x 坐标
			 * @param {Number} y 左上角 y 坐标
			 * @param {Number} w 绘制范围的宽度
			 * @param {Number} h 绘制范围的高度
			 */
			drawPropertyName(g: CanvasRenderingContext2D, property: ht.ui.Property, rowIndex: number, x: number, y: number, w: number, h: number): void;

			/**
			 * 绘制属性值，可重写自定义，如果返回值为 DOM 对象，则使用该 DOM 元素作为渲染器
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {ht.ui.Property} property 属性对象
			 * @param {Object} value 值
			 * @param {Number} rowIndex 行索引
			 * @param {Number} x 左上角x坐标
			 * @param {Number} y 左上角y坐标
			 * @param {Number} w 绘制范围的宽度
			 * @param {Number} h 绘制范围的高度
			 * @param {ht.Data} data 数据元素
			 * @return {HTMLElement} DOM 渲染器
			 */
			drawPropertyValue(g: CanvasRenderingContext2D, property: ht.ui.Property, value: any, rowIndex: number, x: number, y: number, w: number, h: number, data: ht.Data): void | ht.View | HTMLElement;

			/**
			 * 展开分组
			 * @param {String} categoryName 分组名
			 */
			expand(categoryName: string): void;

			/**
			 * 展开所有分组
			 */
			expandAll(): void;

			/**
			 * 获取分组行背景和左侧 toggle 区域背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getIndentBackground(): string | object;

			/**
			 * 获取分组行背景和左侧 toggle 区域背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getIndentBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 返回分组文本颜色，可重写自定义
			 * @param {String} categoryName 分组名
			 * @return {color} 颜色值
			 */
			getCategoryColor(categoryName: string): string;

			/**
			 * 返回分组文本字体，可重载自定义
			 * @param {String} categoryName 分组名
			 * @return {String} 字体
			 */
			getCategoryFont(categoryName: string): string;

			/**
			 * 获取选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCheckIcon(): string | object;

			/**
			 * 获取选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取非选中状态的多选图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getUncheckIcon(): string | object;

			/**
			 * 获取非选中状态的多选图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getUncheckIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取展开图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getExpandIcon(): string | object;

			/**
			 * 获取展开图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getExpandIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取合并图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getCollapseIcon(): string | object;

			/**
			 * 获取合并图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getCollapseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 返回属性图标宽度
			 * @return {Number} 宽度值
			 */
			getIconWidth(): number;

			/**
			 * 返回属性图标高度
			 * @return {Number} 高度值
			 */
			getIconHeight(): number;

			/**
			 * 获取列线是否可见，默认为 true
			 * @return {Boolean} 列线是否可见
			 */
			isColumnLineVisible(): boolean;

			/**
			 * 获取列线颜色
			 * @return {color} 颜色值
			 */
			getColumnLineColor(): string;

			/**
			 * 获取列线位置比例，默认值 0.5，允许范围为 0 ~ 1
			 * @return {Number} 比例值
			 */
			getColumnPosition(): number;

			/**
			 * 获取当前显示的属性所属的数据元素
			 * @return {ht.Data} 数据元素
			 */
			getCurrentData(): ht.Data;

			/**
			 * 获取绑定的数据模型
			 * @return {ht.DataModel} 数据模型
			 */
			getDataModel(): ht.DataModel;

			/**
			 * 获取左侧缩进，左侧空间用于绘制分组 toggle 图标，以及属性提示图标
			 * @return {Number} 缩进值
			 */
			getIndent(): number;

			/**
			 * 返回属性值文本颜色，可重写自定义
			 * @param {ht.ui.Property} property 属性对象
			 * @return {color} 颜色值
			 */
			getCurrentLabelColor(property: ht.ui.Property): string;

			/**
			 * 返回属性值文本字体，可重写自定义
			 * @return {String} 字体
			 */
			getLabelFont(): string;

			/**
			 * 获取属性文本颜色(默认用于属性值、属性名、分组名)
			 * @return {color} 颜色值
			 */
			getLabelColor(): any;

			/**
			 * 获取选中文本颜色(默认用于属性值、属性名)
			 * @return {color} 颜色值
			 */
			getHoverLabelColor(): any;

			/**
			 * 获取选中文本颜色(默认用于属性值、属性名)
			 * @return {color} 颜色值
			 */
			getSelectLabelColor(): any;

			/**
			 * 传入交互事件对象，返回坐标下的属性对象
			 * @param {Event} event 事件对象
			 * @return {ht.ui.Property}
			 */
			getPropertyAt(event: object): ht.ui.Property;

			/**
			 * 返回属性名文本颜色，可重写自定义
			 * @param {ht.ui.Property} property 属性对象
			 * @param {Number} rowIndex 行索引
			 * @return {color} 颜色值
			 */
			getPropertyColor(property: ht.ui.Property, rowIndex: number): string;

			/**
			 * 返回属性名文本字体，可重写自定义
			 * @param {ht.ui.Property} property 属性对象
			 * @param {Number} rowIndex 行索引
			 * @return {color} 字体
			 */
			getPropertyFont(property: ht.ui.Property, rowIndex: number): string;

			/**
			 * 获取属性模型
			 * @return {ht.DataModel} 属性模型
			 */
			getPropertyModel(): ht.DataModel;

			/**
			 * 返回显示在左列的属性名，可重写自定义
			 * @param {ht.ui.Property} 属性对象
			 * @return {String} 属性名
			 */
			getPropertyName(property: ht.ui.Property): string;

			/**
			 * 获取行高
			 * @return {Number} 高度值
			 */
			getRowHeight(): number;

			/**
			 * 获取行高函数，函数内可以根据不同的属性返回不同的高度值
			 * @return {function} 行高函数
			 */
			getRowHeightFunc(): (data: ht.Data) => number;

			/**
			 * 获取属性对象所在的行
			 * @param {ht.ui.Property} property 属性对象
			 * @return {Number} 索引值
			 */
			getRowIndex(property: ht.ui.Property): number;

			/**
			 * 获取 event 事件所在的行索引
			 * @param {Event} event 事件对象
			 * @return {Number} 索引值
			 */
			getRowIndexAt(event: object): number;

			/**
			 * 返回所有属性信息的集合，集合元素为 String 类型代表分组名，{data: d, property: p} 结构代表属性对象
			 * @return {ht.List}
			 */
			getRows(): ht.List;

			/**
			 * 获取行选中背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectRowBackground(): string | object;

			/**
			 * 获取行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取 hover 状态下的行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverRowBackground(): string | object;

			/**
			 * 获取 hover 状态下行选中背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取选中模型
			 * @return {ht.SelectionModel}
			 */
			getSelectionModel(): ht.SelectionModel;

			/**
			 * 获取排序函数
			 * @return {function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取可见过滤器函数
			 * @return {function} 可见过滤器函数
			 */
			getVisibleFunc(): (data: ht.Data) => boolean;

			/**
			 * 是否分组显示，默认为 true
			 * @return {Boolean} 是否分组显示
			 */
			isCategorizable(): boolean;

			/**
			 * 是否可编辑的总开关
			 * @return {Boolean} 是否可编辑
			 */
			isEditable(): boolean;

			/**
			 * 分组是否展开
			 * @param {String} categoryName 分组名
			 * @return {Boolean}
			 */
			isExpanded(categoryName: string): boolean;

			/**
			 * 判断数据元素是否可编辑
			 * @param {Event} e 交互事件
			 * @param {ht.ui.Property} [property] 属性对象
			 * @return {Boolean} 是否可编辑
			 */
			isPropertyEditable(e: object, property?: ht.ui.Property): boolean;

			/**
			 * 判断行线是否可见
			 * @return {Boolean}
			 */
			isRowLineVisible(): boolean;

			/**
			 * 获取行线颜色
			 * @return {color} 颜色值
			 */
			getRowLineColor(): string;

			/**
			 * 获取 hover 状态的属性
			 * @return {ht.ui.Property} 属性对象
			 */
			getHoverProperty(): ht.ui.Property;

			/**
			 * 获取选中状态的属性
			 * @return {ht.ui.Property} 属性对象
			 */
			getSelectProperty(): ht.ui.Property;

			/**
			 * 当前组件是否共享选中模型
			 * @return {Boolean} 是否共享选中模型
			 */
			isSelectionModelShared(): boolean;

			/**
			 * 开始编辑数据，可以调用这个函数手动启动编辑
			 * @param {ht.Data} data 数据元素
			 * @param {Event|ht.ui.Property} 事件对象或 Property 实例
			 * @param {String|Class|ht.ui.editor.Editor} editor 编辑器类或类名或实例
			 */
			beginEdit(data: ht.Data, property: object | ht.ui.Property, editor: string | Function | ht.ui.editor.Editor): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑
			 * @param {Boolean} setValue 是否将 Editor 中的值同步到模型中，如果为 false，Editor 中的值被丢弃
			 */
			endEdit(setValue: boolean): void;

			/**
			 * 结束编辑数据，可以调用这个函数手动结束编辑，重写此函数可以实现编辑数据验证
			 * @param {Object} value 单元格的值
			 * @param {Boolean} saveValue 是否保存值
			 * @param {ht.Data} data 正在编辑的数据行
			 * @param {ht.ui.Property} property 正在编辑的属性
			 * @example
			 * var oldEndEditImpl = tableView.endEditImpl;
			 * tableView.endEditImpl = function(value, saveValue, data, property) {
			 * if (property.getName() === 'name') {
			 *      if (value === '1') {
			 *          // 数据不合法，保持编辑状态
			 *          return;
			 *      }
			 *      else if (value === '2') {
			 *          // 数据不合法，丢掉编辑值，同时结束编辑
			 *          oldEndEditImpl.call(this, value, false, data, property);
			 *          return;
			 *      }
			 *  }
			 *  // 数据正常，结束编辑
			 *  oldEndEditImpl.call(this, value, saveValue, data, property);
			 * 
			 * }
			 */
			endEditImpl(value: any, saveValue: boolean, data: ht.Data, property: ht.ui.Property): void;

			/**
			 * 是否正在编辑数据；如果 data 和 property 为空，返回值表示属性页是否处于编辑状态；
			 * 如果不为空，返回值表示是否正在编辑参数指定的 data 和 property
			 * @param {ht.Data} [data] 数据元素
			 * @param {ht.ui.Property} [property] 属性对象
			 * @return {Boolean} 正在编辑数据
			 */
			isEditing(data?: ht.Data, property?: ht.ui.Property): boolean;

			/**
			 * 获取编辑器
			 * @return {ht.ui.editor.Editor} 编辑器实例
			 */
			getEditor(): ht.ui.editor.Editor;

			/**
			 * 判断属性是否可见；如果参数为空，表示当前组件是否可见
			 * @param {ht.ui.Property} [property] 属性对象
			 * @return {Boolean} 是否可见
			 */
			isVisible(property?: ht.ui.Property): boolean;

			/**
			 * 无效模型，下次刷新时会重新构建 rows，{@link ht.ui.PropertyView#invalidateModel invalidateModel} 的缩写
			 */
			ivm(): void;

			/**
			 * 无效模型，下次刷新时会重新构建 rows
			 */
			invalidateModel(): void;

			/**
			 * 合并分组时调用，可重写做后续处理
			 * @param {String} categoryName 分组名
			 */
			onCollapsed(categoryName: string): void;

			/**
			 * 展开分组时调用，可重写做后续处理
			 * @param {String} categoryName 分组名
			 */
			onExpanded(categoryName: string): void;

			/**
			 * 删除底层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeBottomPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 删除顶层绘制器
			 * @param {function} painter 绘制器函数
			 */
			removeTopPainter(painter: (g: CanvasRenderingContext2D) => void): void;

			/**
			 * 设置是否分组显示
			 * @param {Boolean} categorizable 是否分组
			 */
			setCategorizable(categorizable: boolean): void;

			/**
			 * 设置选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCheckIcon(icon: string | object): void;

			/**
			 * 设置选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置非选中状态的多选图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setUncheckIcon(icon: string | object): void;

			/**
			 * 设置非选中状态的多选图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setUncheckIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置展开图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setExpandIcon(icon: string | object): void;

			/**
			 * 设置展开图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setExpandIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置合并图标图标，可以是颜色或者图片等
			 * @param {Object} icon 图标
			 */
			setCollapseIcon(icon: string | object): void;

			/**
			 * 设置合并图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setCollapseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置列线颜色
			 * @param {color} color 颜色值
			 */
			setColumnLineColor(color: string): void;

			/**
			 * 设置列线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setColumnLineVisible(visible: boolean): void;

			/**
			 * 设置列线位置比例，默认值 0.5，允许范围为 0 ~ 1
			 * @param {Number} position 比例值
			 */
			setColumnPosition(position: number): void;

			/**
			 * 设置绑定的数据模型
			 * @param {ht.DataModel} dataModel 数据模型
			 */
			setDataModel(dataModel: ht.DataModel): void;

			/**
			 * 设置可否编辑的总开关，每个属性对象可单独再控制
			 * @param {Boolean} editable 是否可编辑
			 */
			setEditable(editable: boolean): void;

			/**
			 * 设置左侧缩进，左侧空间用于绘制分组 toggle 图标，以及属性图标
			 * @param {Number} indent 缩进值
			 */
			setIndent(indent: number): void;

			/**
			 * 设置属性文本颜色(默认用于属性值、属性名、分组名)
			 * @param {color} color 颜色值
			 */
			setLabelColor(color: string): void;

			/**
			 * 设置选中文本颜色(默认用于属性值、属性名)
			 * @param {color} color 颜色值
			 */
			setHoverLabelColor(color: string): void;

			/**
			 * 设置选中文本颜色(默认用于属性值、属性名)
			 * @param {color} color 颜色值
			 */
			setSelectLabelColor(color: string): void;

			/**
			 * 设置属性名和属性值文本字体
			 * @param {String} font 字体
			 */
			setLabelFont(font: string): void;

			/**
			 * 以 json 的方式配置属性(设置)
			 * @param {Array} properties json 属性
			 * @example //示例：
			 * propertyView.setProperties([{
			 * 	name: 'id',
			 * 	displayName: '序号'
			 * },
			 * {
			 * 	name: 'background',
			 * 	accessType: 'style'
			 * }
			 * ]);
			 */
			setProperties(properties: Array<object>): void;

			/**
			 * 设置行高
			 * @param {Number} height 行高
			 */
			setRowHeight(height: number): void;

			/**
			 * 设置行高函数，函数内可以根据不同的属性返回不同的高度值
			 * @param {function} func 行高函数
			 * @example
			 * propertyView.setRowHeightFunc(function(property) {
			 * 		if (data.getId() === 1) return 50;
			 * 		else return 24;
			 * });
			 */
			setRowHeightFunc(func: (data: ht.Property) => number): void;

			/**
			 * 设置行线颜色
			 * @param {color} color 颜色值
			 */
			setRowLineColor(color: string): void;

			/**
			 * 设置行线是否可见
			 * @param {Boolean} visible 是否可见
			 */
			setRowLineVisible(visible: boolean): void;

			/**
			 * 设置行选中背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setSelectRowBackground(background: string | object): void;

			/**
			 * 设置行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置 hover 状态下的行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setHoverRowBackground(background: string | object): void;

			/**
			 * 设置 hover 状态下行选中背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置组件是否共享选中模型
			 * @param {Boolean} v 是否共享选中模型
			 */
			setSelectionModelShared(v: boolean): void;

			/**
			 * 设置排序函数
			 * @param {function} func 排序函数
			 */
			setSortFunc(func: (a: ht.Property, b: ht.Property) => boolean): void;

			/**
			 * 设置可见属性过滤器
			 * @param {function} func 过滤器函数
			 */
			setVisibleFunc(func: (data: ht.Property) => boolean): void;

			/**
			 * 获取选中模型，{@link ht.ui.PropertyView#getSelectionModel getSelectionModel}的缩写
			 * @return {ht.SelectionModel}
			 */
			sm(): ht.SelectionModel;

			/**
			 * 切换分组展开合并状态
			 * @param {String} categoryName 分组名
			 */
			toggle(categoryName: string): void;

			/**
			 * 设置属性图标宽度
			 * @param {Number} width 宽度值
			 */
			setIconWidth(width: number): void;

			/**
			 * 设置属性图标高度
			 * @param {Number} height 高度值
			 */
			setIconHeight(height: number): void;

			/**
			 * 设置 hover 状态的属性
			 * @param {ht.ui.Property} property 属性对象
			 */
			setHoverProperty(property: ht.ui.Property): void;

			/**
			 * 设置选中状态的属性
			 * @param {ht.ui.Property} property 属性对象
			 */
			setSelectProperty(property: ht.ui.Property): void;

			/**
			 * 设置分组行背景和左侧 toggle 区域背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setIndentBackground(background: string | object): void;

			/**
			 * 设置分组行背景和左侧 toggle 区域背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setIndentBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取编辑组件的属性，默认返回 property.s('editorViewProperties')
			 * @param {ht.ui.Property} 属性
			 */
			getEditorViewProperties(property: ht.ui.Property): void;

			/**
			 * 获取属性名的对齐方式
			 * @param {ht.ui.Property} property 属性
			 * @return {String} 对齐方式，值为：left|center|right
			 */
			getNameAlign(property: ht.ui.Property): string;

			/**
			 * 获取属性值的对齐方式
			 * @param {ht.ui.Property} property 属性
			 * @return {String} 对齐方式，值为：left|center|right
			 */
			getValueAlign(property: ht.ui.Property): string;

			/**
			 * 获取属性名格子和属性值格子的右侧内边距
			 * @param {ht.ui.Property} [property] 属性
			 * @return {Number} 右侧内边距
			 */
			getCellPaddingLeft(property?: ht.ui.Property): number;

			/**
			 * 设置属性名的对齐方式
			 * @param {String} align 对齐方式，值为：left|center|right
			 */
			setNameAlign(align: string): void;

			/**
			 * 设置属性值的对齐方式
			 * @param {String} align 对齐方式，值为：left|center|right
			 */
			setValueAlign(align: string): void;

			/**
			 * 设置属性名格子和属性值格子的右侧内边距
			 * @param {Number} padding 右侧内边距
			 */
			setCellPaddingLeft(padding: number): void;

			/**
			 * 设置是否可以编辑 DataModel 属性
			 * @param {Boolean} editable
			 */
			setDataModelEditable(editable: boolean): void;

			/**
			 * 判断是否可以编辑 DataModel 属性
			 * @return {Boolean}
			 */
			isDataModelEditable(): boolean;

			/**
			 * 获取编辑器验证函数
			 * @return {Function} 数据验证函数
			 */
			getEditorValidator(): Function;

			/**
			 * 设置编辑器验证函数
			 * @param {Function} validator 数据验证函数，格式为：function(olodValue, newValue, data, property, editor, editorView, endEdit) {}
			 * 其中最后一个参数 endEdit 表示是否要结束编辑，为 false 表示用户不打算结束编辑(比如假设 StringEditor 中文本框的 instant 为 true，每输入一个字符都会用 validator 验证且 endEdit 参数为 fale)
			 * 返回值为 true 表示 newValue 格式合法
			 * 返回值为 false 表示 newValue 格式不合法，同时阻止默认的停止编辑行为(让用户继续编辑)
			 * 返回值为 end 表示 newValue 不合法，同时结束编辑(仅在 endEdit 为 true 时起作用)
			 */
			setEditorValidator(validator: (olodValue: any, newValue: any, data: ht.Data, column: ht.Column, editor: ht.ui.editor.Editor, editorView: ht.ui.View, endEdit: boolean) => boolean | string): void;

			/**
			 * 获取行背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getRowBackground(): string | object;

			/**
			 * 获取行背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getRowBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置行背景；可以是颜色或者图片等
			 * @param {Object} background 背景
			 */
			setRowBackground(background: string | object): void;

			/**
			 * 设置行背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setRowBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;
		}

		/**
		 * 属性面板，这是一个特殊的容器组件，内部创建工具栏(支持分组、过滤、排序)、属性头和属性页组件，并自动从上到下进行布局
		 * 开发者可以通过 getCategoryButton()、getSortButton()、getFilterInput()、getPropertyView() 分别获取分组开关按钮、排序开关按钮、过滤文本框、属性页组件进行修改
		 * 此面板内部对分组开关按钮、排序开关按钮设置了默认属性(背景、图标)，因此外部 style 不再起作用，如果希望能在外部 style 中配置按钮风格，需要重写 createCategoryButton() 和 createSortbutton()
		 * 两个函数，创建 ht.ui.ToggleButton 类型直接返回(或设置样式名以后返回)，这样没有设置默认属性，就可以在外部通过 style 配置
		 * 样式属性(不含从父类继承)：headerBackground, headerBackgroundDrawable, headerLabelColor, headerLabelFont, headerLabelAlign, headerLabels, caseSensitive, toolbarHeight, headerHeight, toolbarPadding
		 * @param {ht.DataModel|Object} [dataModel] 数据容器或属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 */
		export class PropertyPane extends ViewGroup {
			constructor(dataModel?: ht.DataModel | object);

			/**
			 * 以 json 的方式配置属性(新增)，内部调用 getPropertyView().addProperties(properties)
			 * @param {Array} properties json 对象
			 */
			addProperties(properties: Array<object>): void;

			/**
			 * 获取属性头文字颜色
			 * @return {color} 文字颜色
			 */
			getHeaderLabelColor(): string;

			/**
			 * 获取属性头文字字体
			 * @return {String} 文字字体
			 */
			getHeaderLabelFont(): string;

			/**
			 * 获取属性头文字对齐方式
			 * @return {String} 对齐方式，值可能为：'left'|'center'|'right'
			 */
			getHeaderLabelAlign(): string;

			/**
			 * 获取属性头文字内容
			 * @return {Array} 属性头文字内容，默认为 ['Property', 'Value']
			 */
			getHeaderLabels(): Array<string>;

			/**
			 * 获取输入过滤时，是否忽略大小写
			 * @return {Boolean} 是否忽略大小写
			 */
			isCaseSensitive(): boolean;

			/**
			 * 获取工具条高度
			 * @return {Number} 高度值
			 */
			getToolbarHeight(): number;

			/**
			 * 获取工具条内边距
			 * @return {Number|Array} 内边距
			 */
			getToolbarPadding(): number | Array<number>;

			/**
			 * 获取 header 背景，可以是颜色或者图片等
			 * @return {Object} header 背景
			 */
			getHeaderBackground(): string | object;

			/**
			 * 获取 header 背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} header 背景
			 */
			getHeaderBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取属性头高度
			 * @return {Number} 高度值
			 */
			getHeaderHeight(): number;

			/**
			 * 获取排序函数
			 * @return {Function} 排序函数
			 */
			getSortFunc(): (a: any, b: any) => boolean;

			/**
			 * 获取属性页组件
			 * @return {ht.ui.PropertyView} 属性页组件
			 */
			getPropertyView(): ht.ui.PropertyView;

			/**
			 * 获取分组开关按钮
			 * @return {ht.ui.ToggleButton} 分组开关按钮
			 */
			getCategoryButton(): ht.ui.ToggleButton;

			/**
			 * 获取排序开关按钮
			 * @return {ht.ui.ToggleButton} 排序开关按钮
			 */
			getSortButton(): ht.ui.ToggleButton;

			/**
			 * 获取搜索框
			 * @return {ht.ui.TextField} 搜索框
			 */
			getFilterInput(): ht.ui.TextField;

			/**
			 * 创建分组开关按钮
			 * @return {ht.ui.ToggleButton} 按钮实例
			 */
			createCategoryButton(): ht.ui.ToggleButton;

			/**
			 * 创建排序开关按钮
			 * @return {ht.ui.ToggleButton} 按钮实例
			 */
			createSortButton(): ht.ui.ToggleButton;

			/**
			 * 创建搜索框
			 * @return {ht.ui.TextField} 文本框实例
			 */
			createFilerInput(): ht.ui.TextField;

			/**
			 * 绘制属性头文本
			 * @param {CanvasRenderingContext2D} g 画笔对象
			 * @param {String} label 文本
			 * @param {Number} x 绘制范围 x 坐标
			 * @param {Number} y 绘制范围 y 坐标
			 * @param {Number} w 绘制范围的宽度
			 * @param {Number} h 绘制范围的高度
			 */
			drawHeaderLabel(g: CanvasRenderingContext2D, label: string, x: number, y: number, w: number, h: number): void;

			/**
			 * 设置属性头文字颜色
			 * @param {color} color 文字颜色
			 */
			setHeaderLabelColor(color: string): void;

			/**
			 * 设置属性头文字字体
			 * @param {String} font 文字字体
			 */
			setHeaderLabelFont(font: string): void;

			/**
			 * 设置属性头文字对齐方式
			 * @param {String} align 对齐方式，值可能为：'left'|'center'|'right'
			 */
			setHeaderLabelAlign(align: string): void;

			/**
			 * 设置属性头文字内容
			 * @param {Array} labels 属性头文字内容，默认为 ['Property', 'Value']
			 */
			setHeaderLabels(labels: Array<string>): void;

			/**
			 * 设置输入过滤时，是否忽略大小写
			 * @param {Boolean} caseSensitive 是否忽略大小写
			 */
			setCaseSensitive(caseSensitive: boolean): void;

			/**
			 * 设置工具条高度
			 * @param {Number} toolbarHeight 高度值
			 */
			setToolbarHeight(toolbarHeight: number): void;

			/**
			 * 设置工具条内边距
			 * @param {Number|Array} padding 内边距，如果为数组则表示：[上内边距、右内边距、下内边距、左内边距]
			 */
			setToolbarPadding(padding: number | Array<number>): void;

			/**
			 * 设置属性头高度
			 * @param {Number} headerHeight 高度值
			 */
			setHeaderHeight(headerHeight: number): void;

			/**
			 * 设置 header 背景，可以是颜色或者图片等
			 * @param {Object} background header 背景
			 */
			setHeaderBackground(background: string | object): void;

			/**
			 * 设置 header 背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable header 背景
			 */
			setHeaderBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置排序函数
			 * @param {Function} sortFunc 排序函数
			 */
			setSortFunc(func: (a: ht.Property, b: ht.Property) => boolean): void;
		}

		/**
		 * HTML 内容组件，用于展示 HTML 内容，也可以用来嵌套第三方组件，如各种 charts 图表
		 * 样式属性(不含从父类继承)：autoRefreshPreferredSize, scrollBarColor, scrollBarSize, scrollBarTimeout, scrollBarMinLength, scrollBarActiveSize, scrollBarMode
		 * @param {String|HTMLElement|Object} content HTML 内容，支持文本和 DOM 对象或者是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 * @example
		 * var htmlView = new ht.ui.HtmlView();
		 * htmlVew.setContent('<div> This is a div </div>');
		 * 
		 * vBox.addView(htmlView);
		 */
		export class HtmlView extends View {
			constructor(content?: string | HTMLElement | object);

			/**
			 * 获取滚动条颜色
			 * @return {color} 颜色值
			 */
			getScrollBarColor(): string;

			/**
			 * 获取滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @return {Number} 滚动条大小
			 */
			getScrollBarSize(): number;

			/**
			 * 获取滚动条显示时间，超过时间后滚动条将隐藏
			 * @return {Number} 滚动条显示时间
			 */
			getScrollBarTimeout(): number;

			/**
			 * 获取滚动条最小长度
			 * @return {Number} 滚动条最小长度
			 */
			getScrollBarMinLength(): number;

			/**
			 * 获取滚动条感应区域的大小
			 * @return {Number} 滚动条感应区域的大小
			 */
			getScrollBarActiveSize(): number;

			/**
			 * 获取滚动条模式，支持 'on'|'off'|'auto'
			 * @return {String} 滚动条模式
			 */
			getScrollBarMode(): string;

			/**
			 * 获取水平滚动值
			 * @return {Number} 水平滚动值
			 */
			getTranslateX(): number;

			/**
			 * 获取垂直滚动值
			 * @return {Number} 垂直滚动值
			 */
			getTranslateY(): number;

			/**
			 * 获取内容文字颜色
			 * @return {color} 文字颜色
			 */
			getContentColor(): string;

			/**
			 * 获取内容文字字体
			 * @return {String} 文字字体
			 */
			getContentFont(): string;

			/**
			 * 显示滚动条，内部会调用 showVScrollBar() 和 showHScrollBar()
			 */
			showScrollBar(): void;

			/**
			 * 显示水平滚动条
			 */
			showHScrollBar(): void;

			/**
			 * 显示垂直滚动条
			 */
			showVScrollBar(): void;

			/**
			 * 获取或设置水平滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateX()；如果不为空，相当于 setTranslateX(value)
			 */
			tx(value?: number): number | void;

			/**
			 * 获取或设置垂直滚动值
			 * @param {Number} [value] 如果为空，相当于 getTranslateY()；如果不为空，相当于 setTranslateY(value)
			 */
			ty(value?: number): number | void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} x 水平滚动值增量
			 * @param {Number} y 垂直滚动值增量
			 * @param {Boolean} [anim] 是否使用动画
			 */
			translate(x: number, y?: number, anim?: boolean): void;

			/**
			 * 事件的坐标是否接近水平滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToHScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 事件的坐标是否接近垂直滚动条(接近的范围由 scrollBarActiveSize 决定)
			 * @param {Event} e 鼠标或 Touch 事件对象
			 */
			isCloseToVScrollBar(e: MouseEvent | TouchEvent): void;

			/**
			 * 调用 setTranslateX 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateX(value: number): number;

			/**
			 * 调用 setTranslateY 之前调用此函数确保滚动值是合理范围内，如果滚动值不合理，将会被调整并返回
			 * @param {Number} value 调整之前的滚动值
			 * @return {Number} 调整后的滚动值
			 */
			adjustTranslateY(value: number): number;

			/**
			 * 获取视窗范围，即可视区域
			 * @return {Object} 可见区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getViewRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 获取滚动范围，即内容区域
			 * @return {Object} 内容区域，格式为：{x: x, y: y, width: width, height: height}
			 */
			getScrollRect(): {
				x: number,
				y: number,
				width: number,
				height: number
			};

			/**
			 * 判断组件是否可以垂直滚动(即 scrollRect.height > viewRect.height)
			 * @return {Boolean} 是否可以垂直滚动
			 */
			isVScrollable(): boolean;

			/**
			 * 判断组件是否可以水平滚动(即 scrollRect.width > viewRect.width)
			 * @return {Boolean} 是否可以水平滚动
			 */
			isHScrollable(): boolean;

			/**
			 * 设置水平滚动值
			 * @param {Number} translateX 水平滚动值
			 */
			setTranslateX(translateX: number): void;

			/**
			 * 设置垂直滚动值
			 * @param {Number} translateY 垂直滚动值
			 */
			setTranslateY(translateY: number): void;

			/**
			 * 水平滚动值增加 x，垂直滚动值增加 y
			 * @param {Number} translateX 水平滚动值
			 * @param {Number} translateY 垂直滚动值
			 * @param {Boolean} [anim] 是否使用动画
			 */
			setTranslate(translateX: number, translateY?: number, anim?: boolean): void;

			/**
			 * 设置滚动条颜色
			 * @param {color} color 颜色值
			 */
			setScrollBarColor(color: string): void;

			/**
			 * 设置滚动条大小(横向滚动条的高度，纵向滚动条的宽度)
			 * @param {Number} size 滚动条大小
			 */
			setScrollBarSize(size: number): void;

			/**
			 * 设置滚动条显示时间，超过时间后滚动条将隐藏
			 * @param {Number} timeout 滚动条显示时间
			 */
			setScrollBarTimeout(timeout: number): void;

			/**
			 * 设置滚动条最小长度
			 * @param {Number} length 滚动条最小长度
			 */
			setScrollBarMinLength(length: number): void;

			/**
			 * 设置滚动条感应区域的大小
			 * @param {Number} activeSize 滚动条感应区域的大小
			 */
			setScrollBarActiveSize(activeSize: number): void;

			/**
			 * 设置滚动条模式
			 * @param {String} mode 滚动条模式，可选值为：'on'|'off'|'auto'
			 */
			setScrollBarMode(mode: string): void;

			/**
			 * 获取 HT 组件
			 * @return {String|HTMLElement} HTML 内容，支持文本和 DOM 对象或者是属性配置对象
			 */
			getContent(): string | HTMLElement;

			/**
			 * 判断是否自动刷新 preferredSize
			 * @return {Boolean} 自动刷新 preferredSize
			 */
			getAutoRefreshPreferredSize(): boolean;

			/**
			 * 设置 HT 组件
			 * @param {String|HTMLElement} content HTML 内容，支持文本和 DOM 对象或者是属性配置对象
			 */
			setContent(content: string | HTMLElement): void;

			/**
			 * 设置自动刷新 preferredSize；如果设置为 true，组件每次 validate 的时候都会去检查更新 preferredSize
			 * @param {Boolean} autoRefreshPreferredSize 自动刷新 preferredSize
			 */
			setAutoRefreshPreferredSize(autoRefreshPreferredSize: boolean): void;

			/**
			 * 设置内容文字颜色；此颜色值会被设置到组件 contentDiv 的 CSS 样式(color)上
			 * @param {color} color 文字颜色
			 */
			setContentColor(color: string): void;

			/**
			 * 设置内容文字字体；此字体会被设置到组件 contentDiv 的 CSS 样式(font)上
			 * @param {String} font 字体，如 12px arial
			 */
			setContentFont(font: string): void;
		}

		/**
		 * HT 组件包装器，如果需要将 HT 核心包内的组件放到 UI 库的容器中展示，需要用此包装器进行包装
		 * @param {HTView|Object} content HT 组件或是属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 * @example
		 * var hBox = new ht.ui.HBoxLayout();
		 * var htView = new ht.ui.HTView();
		 * var graphView = new ht.graph.GraphView();
		 * 
		 * htView.setContent(graphView);
		 * 
		 * // 将包装器加到布局器中
		 * hBox.addView(htView);
		 */
		export class HTView extends View {
			constructor(content?: object);
		}


		/**
		 * 弹出框容器；在宿主组件周围显示一个弹框，弹框内可以显示任意 UI 组件或 HTML 内容
		 * 使用此容器需要注意，不要再用 addView 增加子组件，而是使用 setContentView
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 * @example
		 * // 这个例子中演示了创建一个 Popover 显示在按钮周围
		 * 
		 * // 宿主按钮
		 * button = new ht.ui.Button();
		 * button.setText('click me');
		 * 
		 * // 弹出框 (popover) 中的内容组件
		 * htmlView = new ht.ui.HtmlView();
		 * htmlView.setContent('<iframe border="0" style="width: 400px; height: 200px; margin: 0; padding: 0; border: 0;" src="http://www.hightopo.com"></iframe>');
		 * popover = new ht.ui.Popover();
		 * popover.setContentView(htmlView);
		 * 
		 * // 设置按钮的弹出组件及弹出方式
		 * button.setPopover(popover, 'click');
		 * button.setBackground('orange');
		 * button.addToDOM(window, { x: 500, y: 200, width: 80, height: 24 });
		 */
		export class Popover extends ViewGroup {
			constructor(properties?: object);

			/**
			 * 获取弹出框位置；弹出框显示以后才可以获取到值
			 * @return {String} 弹出框位置，值为：topLeft|top|topRight|rightTop|right|rightBottom|bottomRight|bottom|bottomLeft|leftBottom|left|leftTop
			 */
			getPlacement(): string;

			/**
			 * 获取可用的弹出框位置；显示弹出框时遍历此数组寻找合适的显示位置
			 * @return {Array} 弹出框位置数组，默认值为：['topLeft', 'top', 'topRight', 'rightTop', 'right', 'rightBottom', 'bottomRight', 'bottom', 'bottomLeft', 'leftBottom', 'left', 'leftTop'] 
			 */
			getPlacements(): Array<string>;

			/**
			 * 设置可用的弹出框位置；显示弹出框时遍历此数组寻找合适的显示位置
			 * @param {Array} placements 弹出框位置数组，默认值为：['topLeft', 'top', 'topRight', 'rightTop', 'right', 'rightBottom', 'bottomRight', 'bottom', 'bottomLeft', 'leftBottom', 'left', 'leftTop']
			 */
			setPlacements(placements: Array<string>): void;

			/**
			 * 获取箭头区域的填充颜色
			 * @return {color} 颜色值
			 */
			getArrowBackgroundColor(): string;

			/**
			 * 设置箭头区域的填充颜色
			 * @param {color} color 颜色值
			 */
			setArrowBackgroundColor(color: string): void;

			/**
			 * 获取容器中的子组件
			 * @return {ht.ui.View} 子组件
			 */
			getContentView(): ht.ui.View;

			/**
			 * 设置容器中的子组件
			 * @param {ht.ui.View} view 子组件
			 * @param {Object} [layoutParams] 布局参数；可通过 childView.setLayoutPrams({...}) 提前设置并省略此参数
			 */
			setContentView(view: ht.ui.View, layoutParams?: object): void;

			/**
			 * 获取宿主组件
			 * @return {ht.ui.View} 宿主组件
			 */
			getMaster(): ht.ui.View;

			/**
			 * 显示弹框组件；注意：如果弹框有宿主组件，请调用宿主组件上的 showPopover() 和 hidePopover() 实现弹框显示和隐藏
			 */
			show(): void;

			/**
			 * 隐藏弹框组件；注意：如果弹框有宿主组件，请调用宿主组件上的 showPopover() 和 hidePopover() 实现弹框显示和隐藏
			 */
			hide(): void;
		}

		/**
		 * 消息提醒组件；显示图标、标题、文字内容和关闭按钮；
		 * 本组件虽然是个容器(从 ht.ui.ViewGroup 继承)，但是无需调用布局器的相关函数，只设置消息相关属性即可，如标题、内容文本
		 * 样式属性(不含从父类继承)：title, titleFont, titleColor, content, contentColor, contentFont, icon, iconDrawable, closeIcon, closeIconDrawable, fixedWidth
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.ViewGroup}
		 */
		export class Message extends ViewGroup {
			constructor(properties?: object);

			/**
			 * 获取标题
			 * @return {String} 标题文本
			 */
			getTitle(): string;

			/**
			 * 设置标题
			 * @param {String} title 标题文本
			 */
			setTitle(title: string): void;

			/**
			 * 获取标题字体
			 * @return {String} 标题字体
			 */
			getTitleFont(): string;

			/**
			 * 设置标题字体
			 * @param {String} font 标题字体
			 */
			setTitleFont(font: string): void;

			/**
			 * 获取标题文本颜色
			 * @return {color} 颜色值
			 */
			getTitleColor(): string;

			/**
			 * 设置标题文本颜色
			 * @param {color} color 颜色值
			 */
			setTitleColor(color: string): void;

			/**
			 * 获取消息内容
			 * @return {String} 消息内容文本
			 */
			getContent(): string;

			/**
			 * 设置消息内容
			 * @param {String} content 消息内容文本
			 */
			setContent(content: string): void;

			/**
			 * 获取消息内容字体
			 * @return {String} 消息内容字体
			 */
			getContentFont(): string;

			/**
			 * 设置消息内容字体
			 * @param {String} font 标题字体
			 */
			setContentFont(font: string): void;

			/**
			 * 获取消息内容文本颜色
			 * @return {color} 颜色值
			 */
			getContentColor(): string;

			/**
			 * 设置消息内容文本颜色
			 * @param {color} color 颜色值
			 */
			setContentColor(color: string): void;

			/**
			 * 设置图标，可以是颜色或者图片等
			 * @param {Object} icon 图标，可以是颜色值、图片名、图片路径、矢量对象等
			 */
			setIcon(icon: string | object): void;

			/**
			 * 设置图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 图标
			 */
			setIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取图标，可以是颜色或者图片等
			 * @return {Object} 图标
			 */
			getIcon(): string | object;

			/**
			 * 获取图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 图标
			 */
			getIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置关闭图标
			 * @param {Object} icon 关闭图标，可以是颜色或者图片等
			 */
			setCloseIcon(icon: string | object): void;

			/**
			 * 设置关闭图标的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 关闭图标
			 */
			setCloseIconDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取关闭图标，可以是颜色或者图片等
			 * @return {Object} 关闭图标
			 */
			getCloseIcon(): string | object;

			/**
			 * 获取关闭图标的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 关闭图标
			 */
			getCloseIconDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取固定宽度；消息组件的宽度会尽量以此宽度为准，高度自适应
			 * @return {Number} 宽度值
			 */
			getFixedWidth(): number;

			/**
			 * 设置固定宽度；消息组件的宽度会尽量以此宽度为准，高度自适应
			 * @param {Number} width 宽度值
			 */
			setFixedWidth(width: number): void;
		}

		/**
		 * 消息框组件；在页面中心弹出对话框，增加了直接设置内容文本的功能，并且可以通过限制文本宽度实现高度自适应
		 * 样式属性(不含从父类继承)：contentText, contentPadding, contentIcon, contentTextColor, contentTextFont, fixedWith
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.Dialog}
		 */
		export class Alert extends Dialog {
			constructor(properties?: Object);

			/**
			 * 获取内容文本
			 * @return {String} 内容文本
			 */
			getContentText(): string;

			/**
			 * 设置内容文本
			 * @param {String} text 内容文本
			 */
			setContentText(text: string): void;

			/**
			 * 获取内容区域的内边距
			 * @return {Number|Array} 内边距
			 */
			getContentPadding(): number | Array<number>;

			/**
			 * 设置内容区域的内边距
			 * @param {Number|Array} padding 内边距
			 */
			setContentPadding(padding: number | Array<number>): void;

			/**
			 * 获取内容区域的图标
			 * @return {String} 图标名称
			 */
			getContentIcon(): string | object;

			/**
			 * 设置内容区域的图标
			 * @param {String} icon 图标名称
			 */
			setContentIcon(icon: string | object): void;

			/**
			 * 获取内容文本的颜色值
			 * @return {color} 颜色值
			 */
			getContentTextColor(): string;

			/**
			 * 设置内容文本的颜色值
			 * @param {color} color 颜色值
			 */
			setContentTextColor(color: string): void;

			/**
			 * 获取内容文本的字体
			 * @return {String} 字体
			 */
			getContentTextFont(): string;

			/**
			 * 设置内容文本的字体
			 * @param {String} font 字体
			 */
			setContentTextFont(font: string): void;

			/**
			 * 获取固定宽度；提示框的宽度会尽量以此宽度为准，高度自适应
			 * @return {Number} 宽度值
			 */
			getFixedWidth(): number;

			/**
			 * 设置固定宽度；提示框的宽度会尽量以此宽度为准，高度自适应
			 * @param {Number} width 宽度值
			 */
			setFixedWidth(width: number): void;

			/**
			 * 内容区域的输入组件，显示在 contentText 下方
			 * @return {ht.ui.View} 组件
			 */
			getContentInput(): ht.ui.View;

			/**
			 * 设置内容区域的输入组件，显示在 contentText 下方
			 * @param {ht.ui.View} view 输入组件
			 */
			setContentInput(view: ht.ui.View): void;

			/**
			 * 获取用户按下 `Esc` 时要触发的事件处理器函数
			 * @return {Function}
			 */
			getEscHandler(): (e: KeyboardEvent) => void;

			/**
			 * 设置用户按下 `Esc` 时要触发的事件处理器函数
			 * @param {Function} handler
			 */
			setEscHandler(handler: (e: KeyboardEvent) => void): void;

			/**
			 * 获取用户按下 `Enter` 时要触发的事件处理器函数
			 * @return {Function}
			 */
			getEnterHandler(): (e: KeyboardEvent) => void;

			/**
			 * 设置用户按下 `Enter` 时要触发的事件处理器函数
			 * @param {Function} handler
			 */
			setEnterHandler(handler: (e: KeyboardEvent) => void): void;
		}

		/**
		 * 面包屑导航组件，可以将当前所在位置显示给用户，允许用户点击跳转到其它位置
		 * 样式属性(不含从父类继承)：items, itemGap, separator, separatorDrawable, separatorWidth, separatorHeight,
		 *      itemBackground, itemBackgroundDrawable, hoverItemBackground, hoverItemBackgroundDrawable, activeItemBackground, activeItemBackgroundDrawable, selectItemBackground, selectItemBackgroundDrawable,
		 *      itemTextColor, hoverItemTextColor, activeItemTextColor, selectItemTextColor,
		 *      itemTextFont, itemIconWidth, itemIconHeight, itemIconTextGap, itemPadding
		 * @param {Object} [properties] 属性配置对象
		 * @constructor
		 * @extends {ht.ui.View}
		 */
		export class Breadcrumb extends View {
			/**
			 * 获取导航配置 json
			 * @return {Array} json
			 */
			getItems(): Array<object>;

			/**
			 * 设置菜单配置 json
			 * @param {Array} json 格式：[{icon: 'a', hoverIcon: 'b', 'activeIcon': 'c', 'selectIcon': 'd', text: 'text'}]
			 */
			setItems(json: Array<object>): void;

			/**
			 * 获取导航按钮之间的间距
			 * @return {Number} 距离值
			 */
			getItemGap(): number;

			/**
			 * 设置导航按钮之间间距
			 * @param {Number} gap 距离值
			 */
			setItemGap(gap: number): void;

			/**
			 * 获取导航按钮之间的分隔符，这是个 Drawable 类型，因此可以使用颜色值、图片名等
			 * @return {Object}
			 */
			getSeparator(): string | object;

			/**
			 * 设置导航按钮之间的分隔符
			 * @param {Object} separator 颜色值、图片名等
			 */
			setSeparator(separator: string | object): void;

			/**
			 * 获取导航按钮之间的分隔符的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable}
			 */
			getSeparatorDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置导航按钮之间的分隔符的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable
			 */
			setSeparatorDrawable(separator: ht.ui.drawable.Drawable): void;

			/**
			 * 获取导航按钮之间的分隔符的宽度
			 * @return {Number} 宽度值
			 */
			getSeparatorWidth(): number;

			/**
			 * 设置导航按钮之间的分隔符的宽度
			 * @param {Number} width 宽度值
			 */
			setSeparatorWidth(width: number): void;

			/**
			 * 获取导航按钮之间的分隔符的高度
			 * @return {Number} 高度值
			 */
			getSeparatorHeight(): number;

			/**
			 * 设置导航按钮之间的分隔符的高度
			 * @param {Number} height 高度值
			 */
			setSeparatorHeight(height: number): void;

			/**
			 * 获取导航按钮的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getItemBackground(): string | object;

			/**
			 * 获取导航按钮在 hover 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getHoverItemBackground(): string | object;

			/**
			 * 获取导航按钮在 active 状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getActiveItemBackground(): string | object;

			/**
			 * 获取导航按钮在选中状态下的背景；可以是颜色或者图片等
			 * @return {Object} 背景
			 */
			getSelectItemBackground(): string | object;

			/**
			 * 获取导航按钮背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取导航按钮在 hover 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getHoverItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取导航按钮在 active 状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getActiveItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 获取导航按钮在选中状态下背景的 Drawable 对象
			 * @return {ht.ui.drawable.Drawable} 背景
			 */
			getSelectItemBackgroundDrawable(): ht.ui.drawable.Drawable;

			/**
			 * 设置导航按钮的背景
			 * @param {Object} background 背景，可以是颜色或者图片等
			 */
			setItemBackground(background: string | object): void;

			/**
			 * 设置导航按钮在 hover 状态下的背景
			 * @param {Object} background 背景，可以是颜色或者图片等
			 */
			setHoverItemBackground(background: string | object): void;

			/**
			 * 设置导航按钮在 active 状态下的背景；
			 * @param {Object} background 背景，可以是颜色或者图片等
			 */
			setActiveItemBackground(background: string | object): void;

			/**
			 * 设置导航按钮在选中状态下的背景；
			 * @param {Object} background 背景，可以是颜色或者图片等
			 */
			setSelectItemBackground(background: string | object): void;

			/**
			 * 设置导航按钮背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置导航按钮在 hover 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setHoverItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置导航按钮在 active 状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setActiveItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 设置导航按钮在选中状态下背景的 Drawable 对象
			 * @param {ht.ui.drawable.Drawable} drawable 背景
			 */
			setSelectItemBackgroundDrawable(drawable: ht.ui.drawable.Drawable): void;

			/**
			 * 获取导航按钮文字颜色
			 * @return {color} 文字颜色
			 */
			getItemTextColor(): string;

			/**
			 * 获取导航按钮在 hover 状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getHoverItemTextColor(): string;

			/**
			 * 获取导航按钮在 active 状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getActiveItemTextColor(): string;

			/**
			 * 获取导航按钮在选中状态下文字颜色
			 * @return {color} 文字颜色
			 */
			getSelectItemTextColor(): string;

			/**
			 * 设置导航按钮文字颜色
			 * @param {color} color 文字颜色
			 */
			setItemTextColor(color: string): void;

			/**
			 * 设置导航按钮在 hover 状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setHoverItemTextColor(color: string): void;

			/**
			 * 设置导航按钮在 active 状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setActiveItemTextColor(color: string): void;

			/**
			 * 设置导航按钮在选中状态下文字颜色
			 * @param {color} color 文字颜色
			 */
			setSelectItemTextColor(color: string): void;

			/**
			 * 获取导航按钮文字的字体
			 * @return {String} 字体
			 */
			getItemTextFont(): string;

			/**
			 * 设置导航按钮文字的字体
			 * @param {String} font 字体
			 */
			setItemTextFont(font: string): void;

			/**
			 * 获取导航按钮图标的宽度
			 * @return {Number} 宽度值
			 */
			getItemIconWidth(): number;

			/**
			 * 设置导航按钮图标的宽度
			 * @param {Number} width 宽度值
			 */
			setItemIconWidth(width: number): void;

			/**
			 * 获取导航按钮图标的高度
			 * @return {Number} 高度值
			 */
			getItemIconHeight(): number;

			/**
			 * 设置导航按钮图标的高度
			 * @param {Number} height 高度值
			 */
			setItemIconHeight(height: number): void;

			/**
			 * 获取导航按钮图标和文字之间的距离
			 * @return {Number} 距离
			 */
			getItemIconTextGap(): number;

			/**
			 * 设置导航按钮图标和文字之间的距离
			 * @param {Number} gap 距离
			 */
			setItemIconTextGap(gap: number): void;

			/**
			 * 获取导航按钮内边距；如果是数字，说明四边使用相同的内边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 * @return {Number|Array} 内边距
			 */
			getItemPadding(): number | Array<number>;

			/**
			 * 设置导航按钮内边距
			 * @param {Number|Array} padding 内边距；如果是数字，说明四边使用相同的内边距；如果是数组，则格式为：[上边距, 右边距, 下边距, 左边距]
			 */
			setItemPadding(padding: number | Array<number>): void;

			/**
			 * 获取鼠标下的导航按钮
			 * @param {Event} event 鼠标事件
			 * @return {Object} 导航按钮 JSON
			 */
			getItemAt(event: object): object;

			/**
			 * 删除指定下标之后的导航按钮
			 * @param {Number} index 按钮下标，此下标之后的导航按钮被删除
			 */
			truncate(index: number): void;

			/**
			 * 增加导航按钮
			 * @param {Object} item 导航按钮的配置
			 * @param {Number} [index] 插入位置
			 */
			addItem(item: object, index?: number): void;

			/**
			 * 获取当前选中的导航按钮下标
			 * @return {Number}
			 */
			getSelectItemIndex(): number;

			/**
			 * 设置当前选中的导航按钮下标
			 * @param {Number} index
			 */
			setSelectItemIndex(index: number): void;
		}
	}
}

