/**
 * TPS 指令行为包
 * 功能：在聊天框输入 /tps 即可查看服务器当前 TPS 与 MSPT。
 *
 * 兼容 Xbox 成就的要点：
 * 1. 仅使用稳定版 @minecraft/server（2.1.0+），无需开启 "Beta APIs" 实验性玩法；
 * 2. cheatsRequired 设为 false，执行该命令无需开启作弊。
 *
 * 需求：Minecraft 基岩版 1.21.100 及以上。
 */
import {
    CommandPermissionLevel,
    CustomCommandSource,
    CustomCommandStatus,
    system,
    world,
} from "@minecraft/server";

// ---------- TPS 采样 ----------
// 保留最近 100 个游戏 tick 的时间戳（20 TPS 下约 5 秒）。
const MAX_SAMPLES = 100;
const tickTimes = [];

// 每个游戏 tick 记录一次当前时间。服务器卡顿时，tick 之间的
// 真实时间间隔会变大，因此可用它反推出实际 TPS。
system.runInterval(() => {
    tickTimes.push(Date.now());
    if (tickTimes.length > MAX_SAMPLES) {
        tickTimes.shift();
    }
}, 1);

/**
 * 计算当前 TPS（每秒 tick 数），基于滚动时间窗口。
 * 服务器正常运行时为 20.0 TPS。
 */
function getTps() {
    if (tickTimes.length < 2) {
        return 20.0; // 采样不足时返回默认值。
    }
    const first = tickTimes[0];
    const last = tickTimes[tickTimes.length - 1];
    const elapsedSeconds = (last - first) / 1000;
    if (elapsedSeconds <= 0) {
        return 20.0;
    }
    const tickCount = tickTimes.length - 1;
    // 服务器上限为 20 TPS，限制以避免显示异常值。
    return Math.min(tickCount / elapsedSeconds, 20.0);
}

/** 生成 TPS 显示文本（含 MSPT，正常约 50ms/tick）。 */
function formatTpsMessage() {
    const tps = getTps();
    const mspt = 1000 / tps;
    return `§u[Realm]§r 当前TPS为 §a${tps.toFixed(2)}§r ， MSPT为 §a${mspt.toFixed(1)}§r`;
}

// ---------- 注册自定义命令 /tps ----------
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
    customCommandRegistry.registerCommand(
        {
            // 注册为 tps:tps，聊天时 Minecraft 会自动同时注册无命名空间的 /tps。
            name: "tps:tps",
            description: "查看服务器当前 TPS。",
            permissionLevel: CommandPermissionLevel.Any, // 所有玩家均可使用。
            cheatsRequired: false, // 关键：无需开启作弊，保证成就可用。
            mandatoryParameters: [],
            optionalParameters: [],
        },
        (origin) => {
            try {
                const message = formatTpsMessage();
                const entity = origin.sourceEntity;

                if (
                    origin.sourceType === CustomCommandSource.Entity &&
                    entity &&
                    entity.typeId === "minecraft:player"
                ) {
                    // 玩家在聊天框执行：直接回复该玩家。
                    entity.sendMessage(message);
                } else {
                    // 控制台 / 命令方块执行：向全体玩家广播。
                    system.run(() => world.sendMessage(message));
                }

                return { status: CustomCommandStatus.Success };
            } catch (e) {
                console.warn("TPS command failed: " + e);
                return { status: CustomCommandStatus.Failure };
            }
        }
    );
});
