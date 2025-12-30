declare namespace ht {

    export class animationplayer {
        static g3d: graph3d.Graph3dView;
        static player3d: any;
        /**
         * 增加图标监听器
         * @param {Function} listener 监听器函数
         * @param {Object} [scope] 监听器函数域
         * @param {boolean} [ahead] 是否将当前监听器插入到监听器列表开头
         */
        addSymbolEvent(key: string, func: Function, score?: any): boolean;

        /**
         *  移除图标动画
         * @param {string | ht.Node} anim 动画名称或者节点
         * @param {ht.Node} node 节点
         * @memberof animationplayer
         */
        removeSymbolAnimation(anim?: string | ht.Node, node?: ht.Node): void;

        static getVersion(): string;
        static symbolAnimationPlayer(): any;

        static blueprintplayer: any;

        _animationMap: any;

        /**
         * 增加监听器
         * @param {Function} listener 监听器函数
         * @param {Object} [scope] 监听器函数域
         * @param {boolean} [ahead] 是否将当前监听器插入到监听器列表开头
         */
        addEvent(key: string, func: Function, score?: any): boolean;

        /**
         * 播放动画
         * @param {(ht.graph.GraphView | ht.graph3d.Graph3dView)} gv
         * @param {(string | Array<string>)} anims 播放动画文件中所有物体的动画
         * @param {ht.Data} [node] 播放动画文件中单个图元的动画
         * @param {string} [finishName] 设置动画结束监听到要播放的动画上, 最后一个是回调参数
         * @param {*} [xx]
         * @param {number} [speed]  以某一速度单独播放该动画文件，不受全局速度的影响
         * @memberof animationplayer
         */
        play(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string | Array<string>, node?: ht.Data, finishName?: string, xx?: any, speed?: number): void;

        playSymbol(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string | Array<string>, node?: ht.Data, finishName?: string, xx?: any, speed?: number): void;

        /**
         * 倒放动画
         * @param {(ht.graph.GraphView | ht.graph3d.Graph3dView)} gv
         * @param {(string | Array<string>)} anims
         * @param {ht.Data} [node]
         * @param {string} [finishName]
         * @param {*} [xx]
         * @param {number} [speed]
         * @memberof animationplayer
         */
        playBackward(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string | Array<string>, node?: ht.Data, finishName?: string, xx?: any, speed?: number): void;

        /**
         * 移除动画
         * @param {string} anim
         * @memberof animationplayer
         */
        remove(anim: string): void;

        /**
         * 播放动画的某一帧
         * @param {(ht.graph.GraphView | ht.graph3d.Graph3dView)} gv
         * @param {string} anim
         * @param {(ht.Data | null)} node
         * @param {number} frame
         * @memberof animationplayer
         */
        setCurrentFrame(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anim: string, node: ht.Data | null, frame: number): void;

        /**
         * 
         * @param gv 
         * @param anims 
         * @param node 
         * @param start 
         * @param end 
         * @param finishName 
         * @param xx 
         * @param speed 
         */
        playDuring(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string | Array<string>, node?: ht.Data, start?: number, end?: number, finishName?: string, xx?: any, speed?: number): void;

        /**
         * 
         * @param gv 
         * @param anims 
         * @param repeat 
         */
        setRepeat(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string, repeat: boolean): void;

        removeAll(gv: ht.graph.GraphView | ht.graph3d.Graph3dView): void;

        /**
         * ​ 暂停动画
         * @param anim 
         */
        pause(anim: string): void;

        /**
         *  续播
         * @param anim 
         */
        resume(anim: string): void;

        /**
         *  开启/关闭某个图标动画文件的循环播放
         * @param gv 
         * @param fileName 
         * @param repeat 
         */
        setSymbolRepeat(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, fileName: string, repeat: boolean): void;

        /**
         * ​ 倒放图标动画
         * @param gv 
         * @param anims 
         * @param node 
         * @param finishName 
         * @param xx 
         * @param speed 
         */
        playBackwardSymbol(gv: ht.graph.GraphView | ht.graph3d.Graph3dView, anims: string | Array<string>, node?: ht.Data, finishName?: string, xx?: any, speed?: number): void;

        /**
         * ​ 将图标动画设置到某一个帧位
         * @param g2d 
         * @param fileName 
         * @param node 
         * @param frame 
         */
        setSymbolCurrentFrame(g2d: ht.graph.GraphView | ht.graph3d.Graph3dView, fileName: string, node: ht.Data, frame: number): void;

        blueprintplayer(p: any): any

        getNotifier(): ht.Notifier;

        resetDisplay(): void;
    }

}
