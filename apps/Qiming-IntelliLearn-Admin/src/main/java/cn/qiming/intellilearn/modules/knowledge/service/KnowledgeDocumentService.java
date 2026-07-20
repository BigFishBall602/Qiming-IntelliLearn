package cn.qiming.intellilearn.modules.knowledge.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.knowledge.domain.entity.KnowledgeDocumentEntity;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.req.KnowledgeDocumentChunkQueryReq;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.req.KnowledgeDocumentCreateReq;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.req.KnowledgeDocumentQueryReq;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.req.KnowledgeDocumentUpdateReq;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.res.KnowledgeDocumentChunkRes;
import cn.qiming.intellilearn.modules.knowledge.domain.vo.res.KnowledgeDocumentUploadRes;
import org.springframework.web.multipart.MultipartFile;

public interface KnowledgeDocumentService {

    PageResult<KnowledgeDocumentEntity> page(KnowledgeDocumentQueryReq request);

    KnowledgeDocumentEntity detail(Long id);

    PageResult<KnowledgeDocumentChunkRes> chunks(Long id, KnowledgeDocumentChunkQueryReq request);

    Long create(KnowledgeDocumentCreateReq request);

    KnowledgeDocumentUploadRes uploadMarkdownFiles(MultipartFile[] files, Boolean indexNow, String sourceType, String permissionScope);

    KnowledgeDocumentUploadRes uploadJsonFiles(MultipartFile[] files, Boolean indexNow, String sourceType, String permissionScope);

    void update(Long id, KnowledgeDocumentUpdateReq request);

    void reindex(Long id);

    void disable(Long id);
}
