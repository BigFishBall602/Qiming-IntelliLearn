package cn.qiming.intellilearn.modules.sales.service;

import cn.qiming.intellilearn.common.api.PageResult;
import cn.qiming.intellilearn.modules.sales.domain.entity.ProductEntity;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.ProductCreateReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.ProductQueryReq;
import cn.qiming.intellilearn.modules.sales.domain.vo.req.ProductUpdateReq;

public interface ProductService {

    PageResult<ProductEntity> page(ProductQueryReq request);

    ProductEntity detail(Long id);

    Long create(ProductCreateReq request);

    void update(Long id, ProductUpdateReq request);

    void delete(Long id);
}
