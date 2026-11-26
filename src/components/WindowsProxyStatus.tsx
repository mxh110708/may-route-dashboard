import { useState } from "react";
import type { DesktopProfilesState } from "../app/desktop";
import { Button, Dialog } from "./ui";
import styles from "./WindowsProxyStatus.module.css";

export function WindowsProxyStatus(props: {
  health: DesktopProfilesState["windowsProxyHealth"];
  busy: boolean;
  reapply?: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!props.health || props.health === "unsupported") return null;
  const labels = {
    inactive: "未检测（服务停止或正在切换）",
    healthy: "已开启，地址匹配 May Route",
    confirming: "检测到代理设置改变，正在复核",
    repairing: "正在恢复 May Route 系统代理设置",
    retrying: "代理设置持续被改动，将按间隔继续恢复；需要其他代理时请先关闭 Route 总开关",
    unknown: "暂时无法确认系统代理状态，将继续读取；可读取后按当前设置决定是否恢复",
  };
  const summaries = {
    inactive: "未检测", healthy: "系统代理正常", confirming: "正在复核",
    repairing: "正在恢复", retrying: "等待再次恢复", unknown: "状态未知",
  };
  const attention = ["retrying", "unknown"].includes(props.health);
  return (
    <div className={styles.status} data-attention={attention || undefined}>
      <button type="button" className={styles.trigger} aria-label={`Windows 系统代理：${summaries[props.health]}，查看详情`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className={styles.dot} data-health={props.health} aria-hidden="true" />
          <span role="status" aria-live="polite">{summaries[props.health]}</span>
      </button>
      {open && <Dialog onClose={() => setOpen(false)}>
        <h2>Windows 系统代理</h2>
        <div className={styles.detail}>
          <p>{labels[props.health]}。此状态仅反映 Windows 系统代理设置，不代表节点或网站连通性。</p>
          {props.health === "retrying" && props.reapply && (
            <Button size="small" disabled={props.busy} onClick={props.reapply}>重新核对并恢复</Button>
          )}
        </div>
        <Button onClick={() => setOpen(false)}>关闭</Button>
      </Dialog>}
    </div>
  );
}
