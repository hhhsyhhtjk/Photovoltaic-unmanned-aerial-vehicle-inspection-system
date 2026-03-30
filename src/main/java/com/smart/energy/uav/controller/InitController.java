package com.smart.energy.uav.controller;

import com.smart.energy.uav.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "初始化接口")
@RestController
@RequestMapping(path = "/api/init", produces = MediaType.APPLICATION_JSON_VALUE)
public class InitController {

	@Operation(summary = "初始化基础数据（角色、权限、默认管理员）")
	@PostMapping("/basic-data")
	public ApiResponse<Map<String, Object>> initBasicData(@RequestHeader(value = "Authorization", required = false) String token) {
		// 示例：简单校验（生产中请替换为完整鉴权机制）
		if (token == null || token.isBlank()) {
			throw new IllegalArgumentException("缺少Authorization令牌");
		}
		Map<String, Object> result = new HashMap<>();
		result.put("roles", new String[]{"ADMIN", "OPS", "INSPECTOR", "VIEWER"});
		result.put("defaultAdmin", "admin");
		result.put("defaultPassword", "123456");
		result.put("initialized", true);
		return ApiResponse.success("初始化完成", result);
	}
}

