import React, { Component } from "react";

import MediaBlock from "./MediaBlock";
import { DraftUtils, EntityBlockProps } from "../../src/index";

const stopPropagation = (event: React.SyntheticEvent) =>
  event.stopPropagation();

/**
 * Editor block to preview and edit images.
 */
class ImageBlock extends Component<EntityBlockProps> {
  constructor(props: EntityBlockProps) {
    super(props);

    this.changeAlt = this.changeAlt.bind(this);
  }

  changeAlt(e: React.ChangeEvent<HTMLInputElement>) {
    const { block, blockProps } = this.props;
    const { editorState, onChange } = blockProps;

    if (e.currentTarget instanceof HTMLInputElement) {
      const data = {
        alt: e.currentTarget.value,
      };

      onChange(DraftUtils.updateBlockEntity(editorState, block, data));
    }
  }

  render() {
    const { blockProps } = this.props;
    const { entity, onEditEntity, onRemoveEntity } = blockProps;
    const { src, alt } = entity.getData();

    return (
      // eslint-disable-next-line react/jsx-props-no-spreading
      <MediaBlock {...this.props} src={src} label={alt || ""} isLoading={false}>
        <label className="ImageBlock__field">
          <p>Alt text</p>
          {/* React bubbles events from the tooltip portal into Draft.js. */}
          <input
            type="text"
            value={alt || ""}
            onChange={this.changeAlt}
            onFocus={stopPropagation}
            onSelect={stopPropagation}
            onKeyDown={stopPropagation}
            onBeforeInput={stopPropagation}
            onInput={stopPropagation}
            onPaste={stopPropagation}
          />
        </label>
        <button
          type="button"
          className="Draftail-ToolbarButton"
          onClick={onEditEntity}
        >
          Edit
        </button>

        <button
          type="button"
          className="Draftail-ToolbarButton"
          onClick={onRemoveEntity}
        >
          Remove
        </button>
      </MediaBlock>
    );
  }
}

export default ImageBlock;
