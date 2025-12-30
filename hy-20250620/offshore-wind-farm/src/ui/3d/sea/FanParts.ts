import View from '../../View';

/**
 * 风机零部件拆解 3D 视图
 * 直接加载 OBJ 模型，将 6 个部件排成 2×3 网格展示
 */
export default class FanParts3D extends View {
  private _inited = false;

  constructor(view: ht.graph3d.Graph3dView) {
    super(view);
    this.key = 'fanParts3D';
    // 不再通过 url 反序列化场景
    this.url = '';
  }

  /**
   * 禁用一切交互
   */
  onSetup() {
    super.onSetup();
    (this.view as ht.graph3d.Graph3dView).setInteractors([]);
  }

  /**
   * 改写切换逻辑：第一次切换到该视图时构建场景
   */
  handleSwitch(key: string) {
    if (key === this.key) {
      if (!this.active) {
        this.active = true;
        this.onSetup();
      }
      if (!this._inited) {
        this.buildParts();
        this._inited = true;
      }
    } else if (this.active) {
      this.onTearDown();
      this.active = false;
    }
  }

  /**
   * 加载六大部件并排布
   */
  private buildParts() {
    const dm = this.dm;
    dm.clear();

    // 2×3 网格坐标（x, y, z）
    const gridPos: number[][] = [
      [-4000, 0, 1500],
      [0, 0, 1500],
      [4000, 0, 1500],
      [-4000, 0, -1500],
      [0, 0, -1500],
      [4000, 0, -1500]
    ];

    // TODO: 补全其余 5 个部件的 OBJ/MTL 路径
    const parts = [
      {
        shape: 'generator',
        obj: 'assets/tenant/demo_WindEnergy/3D/邱/发电机.obj',
        mtl: 'assets/tenant/demo_WindEnergy/3D/邱/发电机.mtl'
      }
      // 其余部件示例：
      // { shape: 'tower', obj: 'assets/…/塔筒.obj', mtl: 'assets/…/塔筒.mtl' },
      // …
    ];

    parts.forEach((part, idx) => {
      // 预注册 shape3dModel，避免重复加载
      if (!(ht.Default as any).getShape3dModel(part.shape)) {
        (ht.Default as any).loadObj(part.obj, part.mtl, {
          shape3d: part.shape,
          finishFunc: (_json: any, _nodes: any, rawS3: any) => {
            // 创建节点
            const node = new ht.Node();
            node.s('shape3d', part.shape);
            const pos = gridPos[idx] || [0, 0, 0];
            node.p3(pos[0], pos[1], pos[2]);
            node.s('3d.selectable', false);
            dm.add(node);
          }
        });
      } else {
        const node = new ht.Node();
        node.s('shape3d', part.shape);
        const pos = gridPos[idx] || [0, 0, 0];
        node.p3(pos[0], pos[1], pos[2]);
        node.s('3d.selectable', false);
        dm.add(node);
      }
    });

    // 稍后调整相机，保证一次性看到所有部件
    setTimeout(() => {
      const g3d = this.view as ht.graph3d.Graph3dView;
      if ((g3d as any).setEye) {
        (g3d as any).setEye([0, 4000, 9000]);
        (g3d as any).setCenter([0, 0, 0]);
      } else if ((g3d as any).moveCamera) {
        (g3d as any).moveCamera([0, 4000, 9000], [0, 0, 0]);
      }
    }, 1200);
  }
} 