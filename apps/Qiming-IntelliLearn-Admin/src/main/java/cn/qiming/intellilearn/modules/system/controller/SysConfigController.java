package cn.qiming.intellilearn.modules.system.controller;

import cn.qiming.intellilearn.common.api.ApiResponse;
import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.common.dataConfig.entity.SysConfigEntity;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigCreateReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigQueryReq;
import cn.qiming.intellilearn.modules.system.domain.vo.req.SysConfigUpdateReq;
import cn.qiming.intellilearn.modules.system.service.SysConfigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/system/configs")
public class SysConfigController {

    private final SysConfigService sysConfigService;

    @GetMapping
    public ApiResponse<PageResult<SysConfigEntity>> page(SysConfigQueryReq request) {
        return ApiResponse.success(sysConfigService.page(request));
    }

    @GetMapping("/{id}")
    public ApiResponse<SysConfigEntity> detail(@PathVariable Long id) {
        return ApiResponse.success(sysConfigService.detail(id));
    }

    @PostMapping
    public ApiResponse<Long> create(@RequestBody @Valid SysConfigCreateReq request) {
        return ApiResponse.success("创建成功", sysConfigService.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id, @RequestBody @Valid SysConfigUpdateReq request) {
        sysConfigService.update(id, request);
        return ApiResponse.success("更新成功", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        sysConfigService.delete(id);
        return ApiResponse.success("删除成功", null);
    }
}
