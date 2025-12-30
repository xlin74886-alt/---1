import ast
from typing import Any, Dict


ALLOWED_NODES = (
    ast.Expression,
    ast.BoolOp,
    ast.BinOp,
    ast.UnaryOp,
    ast.Compare,
    ast.Name,
    ast.Load,
    ast.Attribute,
    ast.Constant,
    ast.And,
    ast.Or,
    ast.Eq,
    ast.NotEq,
    ast.Lt,
    ast.LtE,
    ast.Gt,
    ast.GtE,
    ast.Add,
    ast.Sub,
    ast.Mult,
    ast.Div,
    ast.Mod,
    ast.USub,
)


def _validate_ast(node: ast.AST) -> None:
    for child in ast.walk(node):
        if not isinstance(child, ALLOWED_NODES):
            raise ValueError(f"表达式包含不允许的语法: {type(child).__name__}")
        if isinstance(child, ast.Name):
            if child.id not in {"status", "ctx", "true", "false", "True", "False", "None"}:
                raise ValueError(f"不允许的标识符: {child.id}")
        if isinstance(child, ast.Call):
            raise ValueError("不允许函数调用")


def eval_expr(expr: str, names: Dict[str, Any]) -> Any:
    if expr is None or str(expr).strip() == "":
        return False
    safe_expr = expr.replace("&&", " and ").replace("||", " or ")
    tree = ast.parse(safe_expr, mode="eval")
    _validate_ast(tree)
    code = compile(tree, filename="<expr>", mode="eval")
    sandbox_globals = {"__builtins__": {}}
    sandbox_locals = {
        "status": names.get("status", {}),
        "ctx": names.get("ctx", {}),
        "true": True,
        "false": False,
        "True": True,
        "False": False,
        "None": None,
    }
    return eval(code, sandbox_globals, sandbox_locals)


