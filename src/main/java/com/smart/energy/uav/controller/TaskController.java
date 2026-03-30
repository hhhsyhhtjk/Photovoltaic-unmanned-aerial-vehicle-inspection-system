package com.smart.energy.uav.controller;

import com.smart.energy.uav.common.ApiResponse;
import com.smart.energy.uav.dto.CreateTaskRequest;
import com.smart.energy.uav.dto.TaskDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Tag(name = "巡检任务接口")
@RestController
@RequestMapping(path = "/api/tasks", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskController {

	private final ConcurrentHashMap<String, TaskDto> store = new ConcurrentHashMap<>();

	@Operation(summary = "创建巡检任务")
	@PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
	public ApiResponse<TaskDto> create(@Valid @RequestBody CreateTaskRequest req) {
		String id = UUID.randomUUID().toString();
		TaskDto dto = new TaskDto();
		dto.setId(id);
		dto.setScene(req.getScene());
		dto.setArea(req.getArea());
		dto.setRoutePlan(req.getRoutePlan());
		dto.setParameters(req.getParameters());
		dto.setStatus("CREATED");
		dto.setCreatedAt(OffsetDateTime.now());
		store.put(id, dto);
		return ApiResponse.success("创建成功", dto);
	}

	@Operation(summary = "查询任务详情")
	@GetMapping("/{id}")
	public ApiResponse<TaskDto> detail(@PathVariable String id) {
		TaskDto dto = store.get(id);
		if (dto == null) {
			throw new IllegalArgumentException("任务不存在: " + id);
		}
		return ApiResponse.success(dto);
	}

	@Operation(summary = "任务列表")
	@GetMapping
	public ApiResponse<List<TaskDto>> list() {
		return ApiResponse.success(new ArrayList<>(store.values()));
	}
}

