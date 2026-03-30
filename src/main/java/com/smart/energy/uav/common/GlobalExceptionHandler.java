package com.smart.energy.uav.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiResponse<Void>> handleInvalid(MethodArgumentNotValidException ex) {
		String msg = ex.getBindingResult().getFieldErrors().stream()
			.findFirst()
			.map(err -> err.getField() + " " + err.getDefaultMessage())
			.orElse("参数校验失败");
		return new ResponseEntity<>(ApiResponse.failure(400, msg), HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(BindException.class)
	public ResponseEntity<ApiResponse<Void>> handleBind(BindException ex) {
		String msg = ex.getBindingResult().getFieldErrors().stream()
			.findFirst()
			.map(err -> err.getField() + " " + err.getDefaultMessage())
			.orElse("参数绑定失败");
		return new ResponseEntity<>(ApiResponse.failure(400, msg), HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ApiResponse<Void>> handleIllegalArg(IllegalArgumentException ex) {
		return new ResponseEntity<>(ApiResponse.failure(400, ex.getMessage()), HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiResponse<Void>> handleOther(Exception ex) {
		return new ResponseEntity<>(ApiResponse.failure(500, ex.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
	}
}

