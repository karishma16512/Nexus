
package com.openpath.Main.controllers;

import com.openpath.Main.models.PathItem;
import com.openpath.Main.services.PathItemService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/path-items")
public class PathItemController {

    private final PathItemService pathItemService;

    public PathItemController(PathItemService pathItemService) {
        this.pathItemService = pathItemService;
    }

    @PostMapping
    public ResponseEntity<PathItem> addPathItem(
            @RequestParam Integer pathId,
            @RequestParam Integer resourceId,
            @RequestParam Integer sequenceNo,
            @RequestParam(required = false) Integer prerequisiteItemId) {

        PathItem item = pathItemService.addPathItem(
                pathId, resourceId, sequenceNo, prerequisiteItemId);

        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    @GetMapping("/path/{pathId}")
    public ResponseEntity<List<PathItem>> getItemsByPath(
            @PathVariable Integer pathId) {

        return ResponseEntity.ok(
                pathItemService.getItemsByPath(pathId));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> deletePathItem(
            @PathVariable Integer itemId) {

        pathItemService.deletePathItem(itemId);

        return ResponseEntity.noContent().build();
    }
}
