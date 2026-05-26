<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { fetchGetServerMonitor } from '@/service/api';

defineOptions({ name: 'ServerMonitor' });

const loading = ref(false);

const serverInfo = reactive({
  memory: {
    total: '',
    used: '',
    rate: '',
    php: '',
    free: ''
  },
  cpu: {
    architecture: '',
    model: '',
    physical_cores: 0,
    logical_cores: 0,
    max_frequency: '',
    current_usage: 0
  },
  disk: [] as any[],
  phpEnv: {} as any
});

const toSafePercentage = (value: unknown): number => {
  const raw = String(value ?? '').replace('%', '').trim();
  const num = Number.parseFloat(raw);
  if (Number.isNaN(num)) return 0;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return Number(num.toFixed(2));
};

const updateServer = async () => {
  loading.value = true;
  try {
    const { data } = await fetchGetServerMonitor({});
    if (data) {
      serverInfo.memory = data.memory;
      serverInfo.phpEnv = data.phpEnv;
      serverInfo.disk = data.disk;
      serverInfo.cpu = data.cpu;
    }
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  updateServer();
});
</script>

<template>
  <div class="mb-20px">
    <ElRow :gutter="20">
      <!-- 内存信息 -->
      <ElCol :span="24" class="mb-16px">
        <ElCard shadow="never">
          <template #header>
            <span class="text-lg font-medium">内存信息</span>
          </template>
          <div class="flex justify-between">
            <div class="flex-1">
              <ElDescriptions :column="1" border class="server-descriptions">
                <ElDescriptionsItem label="总内存">
                  {{ serverInfo.memory.total }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="已使用内存">
                  {{ serverInfo.memory.used }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="PHP使用内存">
                  {{ serverInfo.memory.php }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="空闲内存">
                  {{ serverInfo.memory.free }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="使用率">
                  {{ serverInfo.memory.rate }}
                </ElDescriptionsItem>
              </ElDescriptions>
            </div>
            <div class="w-320px p-16px text-center">
              <div class="pb-14px">
                <span class="text-base font-medium">内存使用率</span>
              </div>
              <ElProgress
                type="dashboard"
                :percentage="toSafePercentage(serverInfo.memory.rate)"
              />
            </div>
          </div>
        </ElCard>
      </ElCol>

      <!-- CPU 信息 -->
      <ElCol :span="24" class="mb-16px">
        <ElCard shadow="never">
          <template #header>
            <span class="text-lg font-medium">CPU 信息</span>
          </template>
          <div class="flex justify-between">
            <div class="flex-1">
              <ElDescriptions :column="2" border class="server-descriptions">
                <ElDescriptionsItem label="CPU 型号">
                  {{ serverInfo.cpu.model }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="CPU 架构">
                  {{ serverInfo.cpu.architecture }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="物理核心数">
                  {{ serverInfo.cpu.physical_cores }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="逻辑处理器数">
                  {{ serverInfo.cpu.logical_cores }}
                </ElDescriptionsItem>
                <ElDescriptionsItem label="最大频率">
                  {{ serverInfo.cpu.max_frequency }}
                </ElDescriptionsItem>
              </ElDescriptions>
            </div>
            <div class="w-320px p-16px text-center">
              <div class="pb-14px">
                <span class="text-base font-medium">CPU 使用率</span>
              </div>
              <ElProgress
                type="dashboard"
                :percentage="toSafePercentage(serverInfo.cpu.current_usage)"
              />
            </div>
          </div>
        </ElCard>
      </ElCol>

      <!-- PHP 信息 -->
      <ElCol :span="24" class="mb-16px">
        <ElCard shadow="never">
          <template #header>
            <span class="text-lg font-medium">PHP及环境信息</span>
          </template>
          <div class="py-8px">
            <ElDescriptions v-if="serverInfo.phpEnv" :column="2" border class="server-descriptions">
              <ElDescriptionsItem label="PHP版本">
                {{ serverInfo.phpEnv?.php_version }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="操作系统">
                {{ serverInfo.phpEnv?.os }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="项目路径">
                <div class="break-all">{{ serverInfo.phpEnv?.project_path }}</div>
              </ElDescriptionsItem>
              <ElDescriptionsItem label="内存限制">
                {{ serverInfo.phpEnv?.memory_limit }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="最大执行时间">
                {{ serverInfo.phpEnv?.max_execution_time === '0' ? '无限制' : `${serverInfo.phpEnv?.max_execution_time}秒` }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="错误报告">
                {{ serverInfo.phpEnv?.error_reporting }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="显示错误">
                {{ serverInfo.phpEnv?.display_errors }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="上传限制">
                {{ serverInfo.phpEnv?.upload_max_filesize }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="POST大小">
                {{ serverInfo.phpEnv?.post_max_size }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="扩展目录">
                {{ serverInfo.phpEnv?.extension_dir }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="已加载扩展">
                {{ serverInfo.phpEnv?.loaded_extensions }}
              </ElDescriptionsItem>
            </ElDescriptions>
          </div>
        </ElCard>
      </ElCol>

      <!-- 磁盘信息 -->
      <ElCol :span="24" class="mb-16px">
        <ElCard shadow="never">
          <template #header>
            <span class="text-lg font-medium">磁盘监控</span>
          </template>
          <ElTable :data="serverInfo.disk" style="width: 100%">
            <ElTableColumn prop="filesystem" label="文件系统" />
            <ElTableColumn prop="size" label="总大小" />
            <ElTableColumn prop="used" label="已用空间" />
            <ElTableColumn prop="available" label="可用空间" />
            <ElTableColumn prop="use_percentage" label="使用率">
              <template #default="{ row }">
                <ElProgress
                  :percentage="toSafePercentage(row.use_percentage)"
                  :stroke-width="12"
                  :show-text="true"
                />
              </template>
            </ElTableColumn>
            <ElTableColumn prop="mounted_on" label="挂载点" />
          </ElTable>
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>

<style scoped lang="scss">
.server-descriptions {
  :deep(.el-descriptions__label) {
    width: 200px;
  }

  :deep(.el-descriptions__content) {
    width: 400px;
  }
}
</style>
