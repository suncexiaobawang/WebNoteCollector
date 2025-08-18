// Floating Button Component for Content Script
// Provides a floating bookmark button on web pages

export class FloatingButton {
  private button: HTMLElement | null = null;
  private isVisible = false;
  private onBookmark: () => void;
  private isDragging = false;
  private hasDragged = false; // Track if actual dragging occurred
  private dragStartPosition = { x: 0, y: 0 }; // Track initial mouse position
  private dragOffset = { x: 0, y: 0 };
  private currentState: 'default' | 'loading' | 'success' | 'error' = 'default';
  private animationFrameId: number | null = null;
  private defaultPosition = { left: '2vw', top: '35vh' };
  private resizeListener: (() => void) | null = null;

  constructor(onBookmark: () => void) {
    this.onBookmark = onBookmark;
  }

  show() {
    console.log('[WebNoteCollector] FloatingButton.show() called', {
      hasButton: !!this.button,
      isVisible: this.isVisible
    });
    
    if (this.button || this.isVisible) {
      console.log('[WebNoteCollector] Button already exists or visible, skipping');
      return;
    }
    
    this.createButton();
    this.isVisible = true;
    console.log('[WebNoteCollector] Floating button created and shown');
  }

  hide() {
    if (this.button) {
      this.button.remove();
      this.button = null;
    }
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
      this.resizeListener = null;
    }
    this.isVisible = false;
  }

  private addDragListeners() {
    if (!this.button) return;

    this.button.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.isDragging = false;
      this.hasDragged = false; // Reset drag state
      this.dragStartPosition.x = e.clientX; // Record initial mouse position
      this.dragStartPosition.y = e.clientY;
      this.dragOffset.x = e.clientX - this.button!.offsetLeft;
      this.dragOffset.y = e.clientY - this.button!.offsetTop;
      
      const handleMouseMove = (e: MouseEvent) => {
         e.preventDefault();
         
         // Check if mouse has moved significantly (threshold: 5px)
         const deltaX = Math.abs(e.clientX - this.dragStartPosition.x);
         const deltaY = Math.abs(e.clientY - this.dragStartPosition.y);
         const dragThreshold = 5;
         
         if (deltaX > dragThreshold || deltaY > dragThreshold) {
           this.hasDragged = true; // Mark that actual dragging occurred
         }
         
         if (!this.isDragging) {
           this.isDragging = true;
           this.button!.style.cursor = 'grabbing';
           // Completely disable all transitions during drag
           this.button!.style.transition = 'none';
           this.button!.style.transform = 'none';
         }
         
         // Cancel previous animation frame if exists
         if (this.animationFrameId) {
           cancelAnimationFrame(this.animationFrameId);
         }
         
         // Use requestAnimationFrame for smooth updates
         this.animationFrameId = requestAnimationFrame(() => {
           if (!this.button || !this.isDragging) return;
           
           // Calculate new position with boundary constraints
           let newLeft = e.clientX - this.dragOffset.x;
           let newTop = e.clientY - this.dragOffset.y;
           
           // Ensure button stays within viewport
           const buttonSize = 56;
           const margin = 10;
           newLeft = Math.max(margin, Math.min(window.innerWidth - buttonSize - margin, newLeft));
           newTop = Math.max(margin, Math.min(window.innerHeight - buttonSize - margin, newTop));
           
           // Apply position immediately with no animation
           this.button!.style.left = `${newLeft}px`;
           this.button!.style.top = `${newTop}px`;
           
           this.animationFrameId = null;
         });
       };

      const handleMouseUp = (e: MouseEvent) => {
        e.preventDefault();
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        
        if (this.isDragging) {
           // Cancel any pending animation frame
           if (this.animationFrameId) {
             cancelAnimationFrame(this.animationFrameId);
             this.animationFrameId = null;
           }
           
           this.button!.style.cursor = 'grab';
           // Keep transitions disabled permanently to avoid any elastic effects
           this.button!.style.transition = 'none';
           this.button!.style.transform = 'none';
           
           // Only save position if actual dragging occurred
           if (this.hasDragged) {
             this.savePosition();
           }
         }
         
         // Reset dragging state immediately
         this.isDragging = false;
         
         // Reset hasDragged after a short delay to prevent click event from firing
         setTimeout(() => {
           this.hasDragged = false;
         }, 10);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    });
  }

  private async loadPosition(): Promise<{ left: string; top: string }> {
    try {
      const result = await chrome.storage.local.get('floatingButtonPosition');
      return result.floatingButtonPosition || this.defaultPosition;
    } catch (error) {
      console.warn('Failed to load button position:', error);
      return this.defaultPosition;
    }
  }

  private async savePosition() {
    if (!this.button) return;
    
    try {
      // Convert pixel values to viewport units for responsive positioning
      const leftPx = parseInt(this.button.style.left);
      const topPx = parseInt(this.button.style.top);
      const leftVw = (leftPx / window.innerWidth * 100).toFixed(2) + 'vw';
      const topVh = (topPx / window.innerHeight * 100).toFixed(2) + 'vh';
      
      const position = {
        left: leftVw,
        top: topVh
      };
      await chrome.storage.local.set({ floatingButtonPosition: position });
    } catch (error) {
      console.warn('Failed to save button position:', error);
    }
  }

  private convertToPixels(value: string, dimension: 'width' | 'height'): number {
    if (value.endsWith('vw')) {
      const vwValue = parseFloat(value);
      return (vwValue / 100) * window.innerWidth;
    } else if (value.endsWith('vh')) {
      const vhValue = parseFloat(value);
      return (vhValue / 100) * window.innerHeight;
    } else if (value.endsWith('%')) {
      const percentValue = parseFloat(value);
      const referenceSize = dimension === 'width' ? window.innerWidth : window.innerHeight;
      return (percentValue / 100) * referenceSize;
    } else {
      // Assume it's already in pixels
      return parseFloat(value) || 0;
    }
  }

  private addResizeListener() {
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    
    this.resizeListener = () => {
      if (!this.button) return;
      
      // Get current position as viewport units
      const currentLeft = this.button.style.left;
      const currentTop = this.button.style.top;
      
      // Convert current pixel position to viewport units
      const leftPx = parseInt(currentLeft);
      const topPx = parseInt(currentTop);
      const leftVw = (leftPx / window.innerWidth * 100).toFixed(2) + 'vw';
      const topVh = (topPx / window.innerHeight * 100).toFixed(2) + 'vh';
      
      // Recalculate position based on new window size
      const newLeftPx = this.convertToPixels(leftVw, 'width');
      const newTopPx = this.convertToPixels(topVh, 'height');
      
      // Apply boundary constraints
      const buttonSize = 56;
      const margin = 10;
      const constrainedLeft = Math.max(margin, Math.min(window.innerWidth - buttonSize - margin, newLeftPx));
      const constrainedTop = Math.max(margin, Math.min(window.innerHeight - buttonSize - margin, newTopPx));
      
      // Update button position
      this.button.style.left = `${constrainedLeft}px`;
      this.button.style.top = `${constrainedTop}px`;
    };
    
    window.addEventListener('resize', this.resizeListener);
  }

  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  setLoading(loading: boolean) {
    if (!this.button) return;
    
    const icon = this.button.querySelector('.wnc-icon');
    if (icon) {
      if (loading) {
        this.currentState = 'loading';
        icon.innerHTML = this.getSpinnerIcon();
        this.button.style.pointerEvents = 'none';
        this.button.style.background = 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)';
      } else {
        // Only reset if currently in loading state
        if (this.currentState === 'loading') {
          this.currentState = 'default';
          icon.innerHTML = this.getBookmarkIcon();
          this.button.style.pointerEvents = 'auto';
          this.button.style.background = 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)';
        }
      }
    }
  }

  showSuccess() {
    if (!this.button) return;
    
    this.currentState = 'success';
    const icon = this.button.querySelector('.wnc-icon');
    if (icon) {
      icon.innerHTML = this.getCheckIcon();
      this.button.style.background = '#10b981';
      this.button.style.pointerEvents = 'auto';
      
      setTimeout(() => {
        if (icon && this.currentState === 'success') {
          this.currentState = 'default';
          icon.innerHTML = this.getBookmarkIcon();
          this.button!.style.background = 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)';
        }
      }, 2000);
    }
  }

  showError() {
    if (!this.button) return;
    
    this.currentState = 'error';
    const icon = this.button.querySelector('.wnc-icon');
    if (icon) {
      icon.innerHTML = this.getErrorIcon();
      this.button.style.background = '#ef4444';
      this.button.style.pointerEvents = 'auto';
      
      setTimeout(() => {
        if (icon && this.currentState === 'error') {
          this.currentState = 'default';
          icon.innerHTML = this.getBookmarkIcon();
          this.button!.style.background = 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)';
        }
      }, 2000);
    }
  }

  private createButton() {
    console.log('[WebNoteCollector] Creating floating button...');
    
    // Create button element
    this.button = document.createElement('div');
    this.button.className = 'wnc-floating-button';
    this.button.innerHTML = `
      <div class="wnc-icon">${this.getBookmarkIcon()}</div>
      <div class="wnc-tooltip">Save to WebNoteCollector</div>
    `;
    
    console.log('[WebNoteCollector] Button element created:', this.button);
    
    // Load saved position or use default
    this.loadPosition().then(position => {
      // Convert viewport units to pixels for initial positioning
      const leftPx = this.convertToPixels(position.left, 'width');
      const topPx = this.convertToPixels(position.top, 'height');
      
      // Apply styles with converted position
       this.button!.style.cssText = `
         position: fixed;
         left: ${leftPx}px;
         top: ${topPx}px;
         width: 56px;
         height: 56px;
         background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
         border: 2px solid rgba(255, 255, 255, 0.2);
         border-radius: 50%;
         display: flex;
         align-items: center;
         justify-content: center;
         cursor: grab;
         z-index: 2147483647;
         box-shadow: 0 4px 20px rgba(37, 99, 235, 0.3), 0 2px 8px rgba(0, 0, 0, 0.1);
         transition: none;
         transform: none;
         user-select: none;
         backdrop-filter: blur(10px);
         -webkit-backdrop-filter: blur(10px);
       `;
       
       // Add window resize listener for responsive positioning
       this.addResizeListener();
    });
    
    // Add drag functionality
    this.addDragListeners();

    // Add resize listener for responsive positioning
    this.addResizeListener();

    // Add hover effects (without animations to prevent elastic effects)
    this.button.addEventListener('mouseenter', () => {
      if (this.button && !this.isDragging) {
        // Remove scale transform to eliminate elastic effects
        this.button.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.6)';
        const tooltip = this.button.querySelector('.wnc-tooltip') as HTMLElement;
        if (tooltip) {
          this.updateTooltipPosition(tooltip);
          tooltip.style.opacity = '1';
        }
      }
    });
    
    this.button.addEventListener('mouseleave', () => {
      if (this.button && !this.isDragging) {
        this.button.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.4)';
        const tooltip = this.button.querySelector('.wnc-tooltip') as HTMLElement;
        if (tooltip) {
          tooltip.style.opacity = '0';
        }
      }
    });
    
    // Add click handler
    this.button.addEventListener('click', (e) => {
      // Prevent click if dragging occurred or currently dragging
      if (this.isDragging || this.hasDragged) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      
      e.preventDefault();
      e.stopPropagation();
      
      // Hide tooltip immediately on click
      const tooltip = this.button!.querySelector('.wnc-tooltip') as HTMLElement;
      if (tooltip) {
        tooltip.style.opacity = '0';
      }
      
      this.onBookmark();
    });
    
    // Style the icon
    const icon = this.button.querySelector('.wnc-icon') as HTMLElement;
    if (icon) {
      icon.style.cssText = `
        color: white;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
    }
    
    // Style the tooltip
    const tooltip = this.button.querySelector('.wnc-tooltip') as HTMLElement;
    if (tooltip) {
      tooltip.style.cssText = `
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 10px 14px;
        border-radius: 8px;
        font-size: 13px;
        font-family: system-ui, -apple-system, sans-serif;
        white-space: nowrap;
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;
        z-index: 2147483648;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      `;
    }
    
    // Add to page
    document.body.appendChild(this.button);
  }

  private updateTooltipPosition(tooltip: HTMLElement) {
    if (!this.button) return;
    
    const buttonRect = this.button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Reset positioning
    tooltip.style.left = '';
    tooltip.style.right = '';
    tooltip.style.top = '';
    tooltip.style.bottom = '';
    tooltip.style.transform = '';
    
    const margin = 12; // Distance from button
    
    // Determine horizontal position
    const tooltipWidth = 200; // Approximate tooltip width
    const spaceLeft = buttonRect.left;
    const spaceRight = viewportWidth - buttonRect.right;
    const spaceTop = buttonRect.top;
    const spaceBottom = viewportHeight - buttonRect.bottom;
    
    // Priority: left > right > top > bottom
    if (spaceLeft >= tooltipWidth + margin) {
      // Position to the left
      tooltip.style.right = '100%';
      tooltip.style.top = '50%';
      tooltip.style.transform = 'translateY(-50%)';
      tooltip.style.marginRight = `${margin}px`;
    } else if (spaceRight >= tooltipWidth + margin) {
      // Position to the right
      tooltip.style.left = '100%';
      tooltip.style.top = '50%';
      tooltip.style.transform = 'translateY(-50%)';
      tooltip.style.marginLeft = `${margin}px`;
    } else if (spaceTop >= 40) {
      // Position above
      tooltip.style.bottom = '100%';
      tooltip.style.left = '50%';
      tooltip.style.transform = 'translateX(-50%)';
      tooltip.style.marginBottom = `${margin}px`;
    } else if (spaceBottom >= 40) {
      // Position below
      tooltip.style.top = '100%';
      tooltip.style.left = '50%';
      tooltip.style.transform = 'translateX(-50%)';
      tooltip.style.marginTop = `${margin}px`;
    } else {
      // Fallback: position to the left with viewport adjustment
      tooltip.style.right = '100%';
      tooltip.style.top = '50%';
      tooltip.style.transform = 'translateY(-50%)';
      tooltip.style.marginRight = `${margin}px`;
    }
  }

  private getBookmarkIcon(): string {
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
      </svg>
    `;
  }

  private getSpinnerIcon(): string {
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;">
        <path d="M21 12a9 9 0 11-6.219-8.56"/>
      </svg>
      <style>
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      </style>
    `;
  }

  private getCheckIcon(): string {
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20,6 9,17 4,12"/>
      </svg>
    `;
  }

  private getErrorIcon(): string {
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/>
        <line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
    `;
  }
}