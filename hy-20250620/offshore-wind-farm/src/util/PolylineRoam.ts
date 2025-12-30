import { caluLineLength, caluLineOffset } from "./util";

type LocalListener = (local: number, index: number, roam: PolylineRoam)=>void;

export default class PolylineRoam{
    private g3d: ht.graph3d.Graph3dView;
    private polyline: ht.Polyline;
    private local: number = 0;//当前位置
    private speed: number = 1.5;//速度 单位/秒
    private speedScale: number = 1;//速度缩放
    private headMoveRate: number = 0.1;//头部旋转比
    private centerMultiplyScalar: number = 20;//视角与中心点缩放比
    private eyeOffset: ht.Math.Vector3;//视角偏移
    private isStart: boolean = false;
    private isPause: boolean = false;

    private localListeners: {local:number, listener:LocalListener}[] = [];//位置监听
    private curLocalListenerIndex: number = -1;//当前监听index

    /**
     * @param g3d 
     * @param polyline 
     * @param eyeOffset 视角偏移值
     */
    constructor(g3d: ht.graph3d.Graph3dView, polyline: ht.Polyline, eyeOffset: number[] = [0,1,0]){
        this.g3d = g3d;
        this.polyline = polyline;
        this.eyeOffset = new ht.Math.Vector3(...eyeOffset);
    }

    /**
     * 开始
     */
    start(local: number = 0){
        this.local = local;
        this.isStart = true;
        this.isPause = false;

        this.darkBeforeLocalListeners();
    }

    /**
     * 停止
     */
    stop(){
        this.isStart = false;
    }

    /**
     * 暂停
     */
    pause(){
        this.isPause = true;
    }

    /**
     * 恢复
     */
    resume(){
        this.isPause = false;
    }

    /**
     * 设置速度
     */
    setSpeed(speed: number){
        this.speed = speed;
    }

    /**
     * 获取速度
     */
    getSpeed(){
        return this.speed;
    }

    /**
     * 设置头部移动比
     */
    setHeadMoveRate(rate: number){
        this.headMoveRate = rate;
    }

    /**
     * 获取头部移动比
     */
    getHeadMoveRate(){
        return this.headMoveRate;
    }

    /**
     * 设置速度缩放
     * @param speedScale 
     */
    setSpeedScale(speedScale: number){
        if(speedScale < -1){
            console.warn('速度缩放设置不正确');
            return;
        }
        this.speedScale = speedScale;
    }

    /**
     * 获取当前速度缩放
     */
    getSpeedScale(){
        return this.speedScale;
    }

    /**
     * 获取当前管道位置
     */
    getLocal(): number{
        return this.local;
    }

    /**
     * 添加位置监听
     * @param local 相对位置
     * @param listener 监听器
     */
    addLocalListener(local: number, listener: LocalListener){
        this.localListeners.push({
            local: local,
            listener: listener,
        })
        
        // 从小到大排序
        this.localListeners.sort((a, b) => {
            return a.local - b.local;
        });
    }

    /**
     * 设置视角与中心点距离缩放比
     * 如发现漫游过程为倒向行走，可加大缩放比
     * @param scalar 
     */
    setCenterMultiplyScalar(scalar: number){
        this.centerMultiplyScalar = scalar;
    }

    /**
     * 获取视角与中心点距离缩放比
     * @param scalar 
     */
    getCenterMultiplyScalar(scalar: number){
        return this.centerMultiplyScalar;
    }

    /**
     * 帧回调
     * @param dt 
     * @returns 
     */
    update(dt: number){
        if(!this.isStart || this.isPause){
            return;
        }

        let length = caluLineLength(this.polyline);

        // 步进
        this.local += (dt / 1000) * this.speed * this.speedScale;
        if(this.local > length){
            this.local = length;
            this.isStart = false;//停止运行
        }

        let offset = caluLineOffset(this.polyline, this.local);
        offset.tangent.normalize().multiplyScalar(20);

        // 眼睛
        this.g3d.setEye(new ht.Math.Vector3().addVectors(offset.point, this.eyeOffset).toArray());
        
        // 中心点
        let nowCenter = new ht.Math.Vector3(...this.g3d.getCenter());
        let targetCenter = new ht.Math.Vector3().addVectors(offset.point, offset.tangent).add(this.eyeOffset);
        
        let centerDis = targetCenter.distanceTo(nowCenter);
        let step = centerDis * this.headMoveRate;// * dt / 1000
        this.g3d.setCenter(nowCenter.add(targetCenter.sub(nowCenter).normalize().multiplyScalar(step)).toArray());

        // 处理位置监听
        this.handleLocalListeners();
    }

    /**
     * 处理位置事件派发
     */
    private handleLocalListeners(){
        let l = this.localListeners[this.curLocalListenerIndex];
        if(!l){
            this.curLocalListenerIndex = -1;
            return;
        }
        
        if(this.local >= l.local){
            l.listener(l.local, this.curLocalListenerIndex, this);
            this.curLocalListenerIndex++;
        }
    }

    /**
     * 将小于当前位置的监听失效 更新游标
     */
    private darkBeforeLocalListeners(){
        this.curLocalListenerIndex = 0;

        this.localListeners.forEach((item, idx) => {
            if(item.local < this.local){
                this.curLocalListenerIndex = idx + 1;//游标进位
            }
        });

        if(this.curLocalListenerIndex > this.localListeners.length - 1){//处理游标溢出
            this.curLocalListenerIndex = -1;
        }
    }
}